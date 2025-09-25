import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Button,
  PermissionsAndroid,
  Platform,
  TextInput,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import RNBluetoothClassic, {
  BluetoothEventType,
  BluetoothDevice,
} from "react-native-bluetooth-classic";

export default function App() {
  const [devices, setDevices] = useState([]);
  const [connectedDevice, setConnectedDevice] = useState(null);
  const [logs, setLogs] = useState([]);
  const [outgoing, setOutgoing] = useState("");
  const dataSubscriptionRef = useRef(null);
  const [weight, setWeight] = useState("");

  useEffect(() => {
    (async () => {
      try {
        await requestPermissions();
        await ensureBluetoothEnabled();
        await loadPairedDevices();
      } catch (err) {
        console.warn("Init error", err);
      }
    })();

    // cleanup on unmount
    return () => {
      cleanupSubscription();
      if (connectedDevice && connectedDevice.isConnected) {
        connectedDevice.disconnect().catch(() => {});
      }
    };
  }, []);

  async function requestPermissions() {
    if (Platform.OS !== "android") return;

    // Android 12+ needs BLUETOOTH_SCAN / BLUETOOTH_CONNECT
    const toRequest = [PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION];

    if (Platform.Version >= 31) {
      // use string names for safety
      toRequest.push("android.permission.BLUETOOTH_SCAN");
      toRequest.push("android.permission.BLUETOOTH_CONNECT");
    }

    try {
      const results = await PermissionsAndroid.requestMultiple(toRequest);
      // you can check the results here if needed
    } catch (err) {
      console.warn("Permission request failed", err);
    }
  }
  async function ensureBluetoothEnabled() {
    const enabled = await RNBluetoothClassic.isBluetoothEnabled();
    if (!enabled) {
      // This will show the system Bluetooth enable dialog
      await RNBluetoothClassic.requestBluetoothEnabled();
    }
  }

  async function loadPairedDevices() {
    console.log("loadPairedDevices");

    try {
      const bonded = await RNBluetoothClassic.getBondedDevices();
      console.log("bonded", bonded);

      setDevices(bonded || []);
    } catch (err) {
      console.warn("Failed to get bonded devices", err);
      setDevices([]);
    }
  }

  useEffect(() => {
    if (connectedDevice) {
      // Initialize data reading subscription
      const subscription = connectedDevice.onDataReceived((event) => {
        console.log("=== DATA RECEIVED EVENT ===");
        console.log("Event:", event);
        console.log("Event data:", event.data);
        console.log("Event timestamp:", event.timestamp);

        // Parse the received data
        const parsed = parseWeight(event.data);
        if (parsed) {
          setWeight(parsed);
          appendLog(`Weight received: ${parsed}`);
        } else {
          appendLog(`Raw data received: ${event.data}`);
        }
      });

      // Store subscription reference for cleanup
      dataSubscriptionRef.current = subscription;

      return () => {
        if (subscription && typeof subscription.remove === "function") {
          subscription.remove();
        }
      };
    }
  }, [connectedDevice]);

  async function connectToDevice(device) {
    try {
      const connected = await device.connect({
        // Connection options based on official documentation
        CONNECTOR_TYPE: "rfcomm",
        CONNECTION_TYPE: "delimited",
        DELIMITER: "\n",
        DEVICE_CHARSET: "ascii",
        READ_SIZE: 1024,
        READ_TIMEOUT: 0,
        SECURE_SOCKET: true,
      });

      if (connected) {
        // const readdata = await device.read();
        // const writedata = await device.write("W\r\n", "ascii");
        // console.log("readdata", readdata);
        // console.log("writedata", writedata);

        setConnectedDevice(device);
        appendLog(`Connected to ${device.name || device.id}`);

        // Initialize data reading subscription following official documentation
        const subscription = device.onDataReceived((event) => {
          console.log("=== CONNECTION DATA RECEIVED ===");
          console.log("Event:", event);
          console.log("Event data:", event.data);

          // Parse the received data
          const parsed = parseWeight(event.data);
          if (parsed) {
            setWeight(parsed);
            appendLog(`Weight received: ${parsed}`);
          } else {
            appendLog(`Raw data received: ${event.data}`);
          }
        });

        // Store subscription reference
        dataSubscriptionRef.current = subscription;
        appendLog("Data subscription established successfully");
      } else {
        Alert.alert(
          "Connection failed",
          `Could not connect to ${device.name || device.id}`
        );
      }
    } catch (err) {
      console.error("connectToDevice error", err);
      Alert.alert("Connection error", String(err));
    }
  }

  function parseWeight(raw) {
    if (!raw) return null;

    // remove extra whitespace
    const cleaned = raw.trim();

    // find the first number (handles "12.34kg", "WT=12.34" etc)
    const match = cleaned.match(/[-+]?[0-9]*\.?[0-9]+/);
    if (match) {
      return match[0]; // "12.34"
    }
    return null;
  }

  function cleanupSubscription() {
    try {
      if (
        dataSubscriptionRef.current &&
        typeof dataSubscriptionRef.current.remove === "function"
      ) {
        dataSubscriptionRef.current.remove();
        dataSubscriptionRef.current = null;
      }
    } catch (err) {
      // ignore
    }
  }

  async function getWeight() {
    if (!connectedDevice) {
      Alert.alert("Error", "No device connected");
      return;
    }

    try {
      appendLog("=== GETTING WEIGHT ===");

      // Method 1: Try to read any available data first
      appendLog("Checking for available data...");
      const available = await connectedDevice.available();
      appendLog(`Available messages: ${available}`);

      if (available > 0) {
        const message = await connectedDevice.read();
        console.log("=== READ MESSAGE ===");
        console.log("Message:", message);
        console.log("Message data:", message.data);

        if (message && message.data) {
          const parsed = parseWeight(message.data);
          if (parsed) {
            setWeight(parsed);
            appendLog(`Weight from available data: ${parsed}`);
            return;
          } else {
            appendLog(`Raw available data: ${message.data}`);
          }
        }
      }

      // Method 2: Send command and read response
      appendLog("Sending weight request command...");
      const writeResult = await connectedDevice.write("W\r\n", "ascii");
      console.log("Write result:", writeResult);
      appendLog(`Command sent successfully: ${writeResult}`);

      // Wait a moment for response
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Check for response
      const responseAvailable = await connectedDevice.available();
      appendLog(`Response available: ${responseAvailable} messages`);

      if (responseAvailable > 0) {
        const response = await connectedDevice.read();
        console.log("=== RESPONSE MESSAGE ===");
        console.log("Response:", response);
        console.log("Response data:", response.data);

        if (response && response.data) {
          const parsed = parseWeight(response.data);
          if (parsed) {
            setWeight(parsed);
            appendLog(`Weight from command response: ${parsed}`);
          } else {
            appendLog(`Raw response data: ${response.data}`);
          }
        } else {
          appendLog("No response data received");
        }
      } else {
        appendLog("No response available after command");
      }
    } catch (err) {
      console.error("Get weight error:", err);
      appendLog(`Get weight error: ${err.message}`);
      Alert.alert("Read error", String(err));
    }
  }

  // Test proper event handling following official documentation
  async function testProperEventHandling() {
    if (!connectedDevice) {
      Alert.alert("Error", "No device connected");
      return;
    }

    try {
      appendLog("=== TESTING PROPER EVENT HANDLING ===");
      appendLog(
        "Following official react-native-bluetooth-classic documentation"
      );

      // Test 1: Check connection status
      const isConnected = await connectedDevice.isConnected();
      appendLog(`Device connected: ${isConnected}`);

      // Test 2: Check available data
      const available = await connectedDevice.available();
      appendLog(`Available messages: ${available}`);

      // Test 3: Try to read any existing data
      if (available > 0) {
        appendLog("Reading existing data...");
        const message = await connectedDevice.read();
        console.log("=== EXISTING MESSAGE ===");
        console.log("Message object:", message);
        console.log("Message data:", message.data);
        console.log("Message timestamp:", message.timestamp);

        if (message && message.data) {
          appendLog(`Existing data: ${message.data}`);
          const parsed = parseWeight(message.data);
          if (parsed) {
            setWeight(parsed);
            appendLog(`Parsed weight: ${parsed}`);
          }
        }
      } else {
        appendLog("No existing data available");
      }

      // Test 4: Send a test command
      appendLog("Sending test command...");
      const writeResult = await connectedDevice.write("W\r\n", "ascii");
      appendLog(`Write result: ${writeResult}`);

      // Test 5: Wait and check for response
      appendLog("Waiting for response...");
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const responseAvailable = await connectedDevice.available();
      appendLog(`Response available: ${responseAvailable} messages`);

      if (responseAvailable > 0) {
        const response = await connectedDevice.read();
        console.log("=== RESPONSE MESSAGE ===");
        console.log("Response object:", response);
        console.log("Response data:", response.data);
        console.log("Response timestamp:", response.timestamp);

        if (response && response.data) {
          appendLog(`Response data: ${response.data}`);
          const parsed = parseWeight(response.data);
          if (parsed) {
            setWeight(parsed);
            appendLog(`Parsed weight: ${parsed}`);
          }
        }
      } else {
        appendLog("No response received");
      }

      // Test 6: Test event subscription
      appendLog("Testing event subscription...");
      if (dataSubscriptionRef.current) {
        appendLog("✓ Event subscription is active");
        appendLog(
          "The onDataReceived listener should automatically capture any incoming data"
        );
      } else {
        appendLog("✗ No event subscription found");
      }

      appendLog("=== EVENT HANDLING TEST COMPLETED ===");
    } catch (err) {
      console.error("Event handling test error:", err);
      appendLog(`Event handling test failed: ${err.message}`);
    }
  }

  // async function getWeight() {
  //   if (!connectedDevice) {
  //     Alert.alert("Error", "No device connected");
  //     return;
  //   }

  //   try {
  //     // 1. Ask the scale for weight (if required by protocol)
  //     await connectedDevice.write("W\r\n", "ascii");

  //     // 2. Try immediate read
  //     const response = await connectedDevice.read();
  //     console.log("Weight raw response:", response);

  //     if (response) {
  //       setWeight(response.trim());
  //     }
  //   } catch (err) {
  //     console.warn("Read error", err);
  //     Alert.alert("Read error", String(err));
  //   }
  // }

  async function disconnect() {
    try {
      cleanupSubscription();
      if (connectedDevice) {
        await connectedDevice.disconnect();
        appendLog(
          `Disconnected from ${connectedDevice.name || connectedDevice.id}`
        );
        setConnectedDevice(null);
      }
    } catch (err) {
      console.warn("Disconnect error", err);
    }
  }
  async function sendMessage() {
    if (!connectedDevice) return;
    try {
      // write accepts a string or bytes depending on the device
      await connectedDevice.write(outgoing + "\n");
      appendLog(`OUT: ${outgoing}`);
      setOutgoing("");
    } catch (err) {
      console.warn("Write error", err);
      Alert.alert("Send error", String(err));
    }
  }

  function appendLog(text) {
    setLogs((prev) => [
      `${new Date().toLocaleTimeString()} — ${text}`,
      ...prev,
    ]);
  }

  const renderDevice = ({ item }) => (
    <View style={styles.deviceCard}>
      <View style={{ flex: 1 }}>
        <Text style={styles.deviceName}>{item.name || "Unnamed"}</Text>
        <Text style={styles.deviceId}>{item.id}</Text>
      </View>
      <View style={styles.deviceButtons}>
        <TouchableOpacity
          style={styles.connectBtn}
          onPress={() => connectToDevice(item)}
          disabled={connectedDevice?.id === item.id}
        >
          <Text style={styles.btnText}>
            {connectedDevice?.id === item.id ? "Connected" : "Connect"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Bluetooth Classic Demo</Text>
        <Button title="Refresh paired" onPress={loadPairedDevices} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Paired Devices</Text>
        <FlatList
          data={devices}
          keyExtractor={(it) => it.id}
          renderItem={renderDevice}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No paired devices. Pair your device in Android Settings.
            </Text>
          }
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Connection</Text>
        {connectedDevice ? (
          <View>
            <Text style={{ fontWeight: "600" }}>
              {connectedDevice.name || connectedDevice.id}
            </Text>
            <Button title="Disconnect" onPress={disconnect} />
            <View style={{ height: 8 }} />
            {/* <TextInput
              placeholder="Text to send"
              value={outgoing}
              onChangeText={setOutgoing}
              style={styles.input}
            />
            <Button title="Send" onPress={sendMessage} /> */}
            <View style={styles.wtContainer}>
              <Button title="Get Weight" onPress={getWeight} />
              <View style={{ height: 8 }} />
              <Button
                title="Test Proper Event Handling"
                onPress={testProperEventHandling}
              />
              <View style={{ height: 8 }} />

              <Text style={styles.weightText}>
                {weight ? `Weight: ${weight}` : "No weight yet"}
              </Text>
            </View>
          </View>
        ) : (
          <Text style={styles.empty}>No device connected</Text>
        )}
      </View>

      <View style={[styles.section, { flex: 1 }]}>
        <Text style={styles.sectionTitle}>Logs</Text>
        <ScrollView style={styles.logBox}>
          {logs.map((l, i) => (
            <Text key={i} style={styles.logText}>
              {l}
            </Text>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f7f8fa", padding: 12 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: { fontSize: 20, fontWeight: "700" },
  section: {
    marginVertical: 8,
    padding: 8,
    backgroundColor: "#fff",
    borderRadius: 10,
    shadowColor: "#00000010",
    elevation: 2,
  },
  sectionTitle: { fontSize: 16, fontWeight: "600", marginBottom: 8 },
  deviceCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  deviceName: { fontSize: 15, fontWeight: "600" },
  deviceId: { fontSize: 12, color: "#666" },
  deviceButtons: {},
  connectBtn: {
    backgroundColor: "#0b84ff",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  btnText: { color: "#fff", fontWeight: "600" },
  empty: { color: "#666" },
  logBox: { maxHeight: 200 },
  logText: { fontSize: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 8,
    marginVertical: 6,
  },
  wtContainer: {
    //       // flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  weightText: { marginTop: 20, fontSize: 20, fontWeight: "bold" },
});

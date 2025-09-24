// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   Button,
//   ScrollView,
//   StyleSheet,
//   PermissionsAndroid,
//   Platform,
// } from "react-native";
// import RNBluetoothClassic, {
//   BluetoothDevice,
// } from "react-native-bluetooth-classic";
// import { NativeEventEmitter, NativeModules } from "react-native";

// // Manually define BTEvents
// const BTEvents = {
//   READ: "BluetoothSerial.read",
//   CONNECTED: "BluetoothSerial.connected",
//   DISCONNECTED: "BluetoothSerial.disconnected",
//   ERROR: "BluetoothSerial.error",
// };
// const eventEmitter = new NativeEventEmitter(NativeModules.BluetoothModule);

// export default function App() {
//   const [bluetoothEnabled, setBluetoothEnabled] = useState(false);
//   const [pairedDevices, setPairedDevices] = useState([]);
//   const [connectedDevice, setConnectedDevice] = useState(null);
//   const [receivedData, setReceivedData] = useState(""); // Request Bluetooth permissions (Android)

//   const requestBluetoothPermissions = async () => {
//     if (Platform.OS === "android") {
//       try {
//         if (Platform.Version >= 31) {
//           // Android 12+
//           const granted = await PermissionsAndroid.requestMultiple([
//             PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
//             PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
//             PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE,
//           ]);
//           return (
//             granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] ===
//               PermissionsAndroid.RESULTS.GRANTED &&
//             granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] ===
//               PermissionsAndroid.RESULTS.GRANTED
//           );
//         } else {
//           // Android 11 and below
//           const granted = await PermissionsAndroid.requestMultiple([
//             PermissionsAndroid.PERMISSIONS.BLUETOOTH,
//             PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADMIN,
//             PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
//           ]);
//           return (
//             granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH] ===
//               PermissionsAndroid.RESULTS.GRANTED &&
//             granted[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] ===
//               PermissionsAndroid.RESULTS.GRANTED
//           );
//         }
//       } catch (error) {
//         console.error("Error requesting Bluetooth permissions:", error);
//         return false;
//       }
//     }
//     return true; // iOS doesn’t need explicit permissions
//   }; // Check if Bluetooth is enabled

//   const checkBluetoothEnabled = async () => {
//     try {
//       const enabled = await RNBluetoothClassic.isBluetoothEnabled();
//       if (!enabled) {
//         await RNBluetoothClassic.requestBluetoothEnabled();
//       }
//       setBluetoothEnabled(true);
//     } catch (error) {
//       console.error("Error enabling Bluetooth:", error);
//     }
//   }; // Get paired devices

//   const fetchPairedDevices = async () => {
//     try {
//       const devices = await RNBluetoothClassic.getBondedDevices();
//       setPairedDevices(devices);
//       console.log("Paired Devices:", devices);
//     } catch (error) {
//       console.error("Error getting paired devices:", error);
//     }
//   }; // Start discovering new devices (optional)

//   const startDiscovery = async () => {
//     try {
//       const discoveredDevices = await RNBluetoothClassic.startDiscovery();
//       console.log("Discovered Devices:", discoveredDevices);
//     } catch (error) {
//       console.error("Error during discovery:", error);
//     }
//   }; // Connect to a selected paired device // const connectToDevice = async (device: BluetoothDevice): Promise<void> => { //      try { //          const connection = await device.connect(); // ✅ Correct Method //          if (connection) { //              setConnectedDevice(device); //              console.log(`Connected to ${device.name}`); //          } //      } catch (error) { //          console.error(`Error connecting to ${device.name}:`, error); //      } // };

//   const connectToDevice = async (device) => {
//     try {
//       await device.connect(); // Connecting to device
//       setConnectedDevice(device);
//       console.log(`Connected to ${device.name}`); // Start reading data from the device
//       readWeightData(device);
//     } catch (error) {
//       console.error(`Error connecting to ${device.name}:`, error);
//     }
//   }; // Function to read weight data from the device

//   const readWeightData = (device) => {
//     device
//       .read() // Read data from the device
//       .then((data) => {
//         console.log("Received Data:", data);
//         setReceivedData(data); // Display the received data (weight)
//       })
//       .catch((error) => {
//         console.error("Error reading data:", error);
//       });
//   }; // Read data from the connected device

//   useEffect(() => {
//     const dataSubscription = eventEmitter.addListener(
//       BTEvents.READ,
//       (event) => {
//         console.log("Received Data:", event.data);
//         setReceivedData(event.data);
//       }
//     );

//     return () => {
//       dataSubscription.remove();
//     };
//   }, []);

//   useEffect(() => {
//     const initializeBluetooth = async () => {
//       const permissionsGranted = await requestBluetoothPermissions();
//       if (permissionsGranted) {
//         await checkBluetoothEnabled();
//         await fetchPairedDevices();
//       } else {
//         console.warn("Bluetooth permissions not granted");
//       }
//     };

//     initializeBluetooth();
//   }, []);

//   return (
//     <ScrollView style={styles.container}>
//       <Text style={styles.title}>Bluetooth Classic Integration</Text>
//       <Text style={styles.text}>
//         Bluetooth Enabled: {bluetoothEnabled ? "Yes" : "No"}
//       </Text>
//       <Text style={styles.subtitle}>Paired Devices:</Text>
//       {pairedDevices.map((device) => (
//         <View key={device.id} style={styles.deviceContainer}>
//           <Text style={styles.deviceText}>Name: {device.name}</Text>
//           <Text style={styles.deviceText}>Address: {device.id}</Text>
//           <Button
//             title={`Connect to ${device.name}`}
//             onPress={() => connectToDevice(device)}
//           />
//         </View>
//       ))}
//       {connectedDevice && (
//         <View style={styles.connectedDevice}>
//           <Text style={styles.subtitle}>
//             Connected to: {connectedDevice.name}
//           </Text>
//           <Text style={styles.text}>Received Data: {receivedData}</Text>
//         </View>
//       )}
//       <View style={styles.buttonContainer}>
//         <Button title="Discover Devices" onPress={startDiscovery} />
//       </View>
//     </ScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     padding: 20,
//     backgroundColor: "#f5f5f5",
//   },
//   title: {
//     fontSize: 22,
//     fontWeight: "bold",
//     marginBottom: 10,
//   },
//   subtitle: {
//     fontSize: 18,
//     fontWeight: "600",
//     marginTop: 20,
//   },
//   text: {
//     fontSize: 16,
//     marginVertical: 5,
//   },
//   deviceContainer: {
//     padding: 10,
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 5,
//     marginVertical: 5,
//   },
//   deviceText: {
//     fontSize: 16,
//   },
//   connectedDevice: {
//     marginTop: 20,
//     padding: 15,
//     borderWidth: 1,
//     borderColor: "#4CAF50",
//     backgroundColor: "#E8F5E9",
//     borderRadius: 5,
//   },
//   buttonContainer: {
//     marginTop: 20,
//   },
// });

////////////////////////////////////////////////////////////////////////////////////////////////

// import React, { useEffect, useState, useRef } from "react";
// import {
//     View,
//     Text,
//     StyleSheet,
//     FlatList,
//     TouchableOpacity,
//     Button,
//     PermissionsAndroid,
//     Platform,
//     TextInput,
//     ScrollView,
//     Alert,
//   } from "react-native";
//   import { SafeAreaView } from "react-native-safe-area-context";
//   import RNBluetoothClassic from "react-native-bluetooth-classic";

//   export default function App() {
//     const [devices, setDevices] = useState([]);
//     const [connectedDevice, setConnectedDevice] = useState(null);
//     const [logs, setLogs] = useState([]);
//     const [outgoing, setOutgoing] = useState("");
//     const dataSubscriptionRef = useRef(null);
//     const [weight, setWeight] = useState("");
//     const [isMonitoring, setIsMonitoring] = useState(false);
//     const monitoringIntervalRef = useRef(null);
//     const [isRawMonitoring, setIsRawMonitoring] = useState(false);
//     const rawMonitoringIntervalRef = useRef(null);

//     useEffect(() => {
//       (async () => {
//         try {
//           await requestPermissions();
//           await ensureBluetoothEnabled();
//           await loadPairedDevices();
//         } catch (err) {
//           console.warn("Init error", err);
//         }
//       })();

//       // cleanup on unmount
//       return () => {
//         cleanupSubscription();
//         stopWeightMonitoring();
//         stopRawDataMonitoring();
//         if (connectedDevice && connectedDevice.isConnected) {
//           connectedDevice.disconnect().catch(() => {});
//         }
//       };
//     }, []);

//     async function requestPermissions() {
//       if (Platform.OS !== "android") return;

//       // Android 12+ needs BLUETOOTH_SCAN / BLUETOOTH_CONNECT
//       const toRequest = [PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION];

//       if (Platform.Version >= 31) {
//         // use string names for safety
//         toRequest.push("android.permission.BLUETOOTH_SCAN");
//         toRequest.push("android.permission.BLUETOOTH_CONNECT");
//       }

//       try {
//         const results = await PermissionsAndroid.requestMultiple(toRequest);
//         // you can check the results here if needed
//       } catch (err) {
//         console.warn("Permission request failed", err);
//       }
//     }
//     async function ensureBluetoothEnabled() {
//       const enabled = await RNBluetoothClassic.isBluetoothEnabled();
//       if (!enabled) {
//         // This will show the system Bluetooth enable dialog
//         await RNBluetoothClassic.requestBluetoothEnabled();
//       }
//     }

//     async function loadPairedDevices() {
//       console.log("loadPairedDevices");

//       try {
//         const bonded = await RNBluetoothClassic.getBondedDevices();
//         console.log("bonded", bonded);

//         setDevices(bonded || []);
//       } catch (err) {
//         console.warn("Failed to get bonded devices", err);
//         setDevices([]);
//       }
//     }

//     async function connectToDevice(device) {
//       try {
//         // SPP UUID for Serial Port Profile (for reference)
//         const SPP_UUID = "00001101-0000-1000-8000-00805F9B34FB";

//         appendLog(
//           `Connecting to ${device.name || device.id} for SPP communication`
//         );
//         appendLog(`Target SPP UUID: ${SPP_UUID}`);
//         appendLog(`Device type: ${device.type || "Unknown"}`);

//         // Connect without UUID parameter - the library handles SPP automatically
//         const connected = await device.connect();
//         console.log("connectToDevice result:", connected);

//         if (connected) {
//           setConnectedDevice(device);
//           appendLog(`Connected to ${device.name || device.id}`);
//           appendLog(
//             "Connection established - ready for SPP serial communication"
//           );
//           appendLog("Note: Using SPP profile for serial communication");

//           // subscribe to incoming data
//           const subscription = device.onDataReceived((event) => {
//             console.log("=== SPP DATA RECEIVED EVENT ===");
//             console.log("Full event object:", JSON.stringify(event, null, 2));
//             console.log("Event data:", event.data);
//             console.log("Event data type:", typeof event.data);
//             console.log(
//               "Event data length:",
//               event.data ? event.data.length : "null"
//             );

//             // event.data is the incoming string/bytes depending on device
//             const receivedData = event.data;
//             appendLog(
//               `SPP IN: ${receivedData} (type: ${typeof receivedData}, length: ${
//                 receivedData ? receivedData.length : "null"
//               })`
//             );

//             // Check if this looks like weight data and update weight
//             if (receivedData && receivedData.trim().length > 0) {
//               const parsedWeight = parseNisanWeightData(receivedData);
//               setWeight(parsedWeight);
//               appendLog(`Auto-detected SPP weight: ${parsedWeight}`);
//             }
//           });

//           dataSubscriptionRef.current = subscription;
//         } else {
//           Alert.alert(
//             "Connection failed",
//             `Could not connect to ${device.name || device.id}`
//           );
//         }
//       } catch (err) {
//         console.error("connectToDevice error", err);
//         appendLog(`Connection error: ${err.message}`);
//         Alert.alert("Connection error", String(err));
//       }
//     }

//     async function getWeight() {
//       if (!connectedDevice) {
//         Alert.alert("Error", "No device connected");
//         return;
//       }

//       try {
//         appendLog("=== Starting weight reading process ===");

//         // Method 1: Try to read available data first
//         console.log("Attempting to read available data...");
//         const availableData = await connectedDevice.read();
//         console.log("availableData", availableData);
//         appendLog(
//           `Available data check: ${availableData ? availableData : "null"}`
//         );

//         if (availableData && availableData.length > 0) {
//           console.log("Weight data (read):", availableData);
//           const parsedWeight = parseNisanWeightData(availableData);
//           setWeight(parsedWeight);
//           appendLog(`Weight: ${parsedWeight}`);
//           return;
//         }

//         // Method 2: Try different command formats and line endings
//         const commandVariations = [
//           "W\r\n", // Carriage return + newline
//           "W\n", // Just newline
//           "W\r", // Just carriage return
//           "W", // No line ending
//           "WEIGHT\r\n", // Full word with CRLF
//           "WEIGHT\n", // Full word with LF
//           "R\r\n", // Read command
//           "R\n", // Read command with LF
//           "?\r\n", // Status query
//           "?\n", // Status query with LF
//           "T\r\n", // Tare command
//           "T\n", // Tare command with LF
//           "Z\r\n", // Zero command
//           "Z\n", // Zero command with LF
//           "READ\r\n", // Full read command
//           "READ\n", // Full read command with LF
//         ];

//         for (const command of commandVariations) {
//           try {
//             appendLog(
//               `Sending command: "${command}" (length: ${command.length})`
//             );
//             console.log(`Writing command: ${JSON.stringify(command)}`);

//             await connectedDevice.write(command);
//             appendLog(`Command sent successfully`);

//             // Try different wait times
//             const waitTimes = [500, 1000, 1500, 2000];

//             for (const waitTime of waitTimes) {
//               appendLog(`Waiting ${waitTime}ms for response...`);
//               await new Promise((resolve) => setTimeout(resolve, waitTime));

//               const responseData = await connectedDevice.read();
//               console.log(`Response after ${waitTime}ms:`, responseData);
//               appendLog(
//                 `Response after ${waitTime}ms: ${
//                   responseData ? responseData : "null"
//                 }`
//               );

//               if (responseData && responseData.length > 0) {
//                 console.log("Weight data (command response):", responseData);
//                 const parsedWeight = parseNisanWeightData(responseData);
//                 setWeight(parsedWeight);
//                 appendLog(`SUCCESS! Weight: ${parsedWeight}`);
//                 return;
//               }
//             }

//             appendLog(`No response for command: ${command.trim()}`);
//           } catch (cmdErr) {
//             appendLog(`Command "${command.trim()}" failed: ${cmdErr.message}`);
//             console.error(`Command error:`, cmdErr);
//           }
//         }

//         // Method 3: Try to check if device is still connected
//         try {
//           const isConnected = connectedDevice.isConnected();
//           appendLog(`Device connection status: ${isConnected}`);
//           console.log("Device connected:", isConnected);
//         } catch (connErr) {
//           appendLog(`Connection check failed: ${connErr.message}`);
//         }

//         appendLog("=== No weight data received from any method ===");
//         setWeight("No data received");
//       } catch (err) {
//         console.warn("Read error", err);
//         Alert.alert("Read error", String(err));
//         appendLog(`Weight read error: ${err.message}`);
//       }
//     }

//     // Function to parse Nisan scale weight data
//     function parseNisanWeightData(rawData) {
//       if (!rawData) return "No data";

//       const cleanData = rawData.trim();
//       console.log("Parsing Nisan data:", cleanData);

//       // Nisan scales typically send data in formats like:
//       // "1.25 kg", "1.25", "W:1.25", "WEIGHT:1.25", etc.

//       // Try to extract numeric weight value
//       const weightMatch = cleanData.match(/(\d+\.?\d*)/);
//       if (weightMatch) {
//         const weight = weightMatch[1];
//         // Check if it's a reasonable weight (0-100kg for this scale)
//         const weightNum = parseFloat(weight);
//         if (weightNum >= 0 && weightNum <= 100) {
//           return `${weight} kg`;
//         }
//       }

//       // If no numeric pattern found, return raw data
//       return cleanData;
//     }

//     async function tryWeightCommands() {
//       if (!connectedDevice) {
//         Alert.alert("Error", "No device connected");
//         return;
//       }

//       appendLog("=== Testing all possible commands ===");

//       // Extended command list for Nisan scales
//       const commands = [
//         // Basic weight commands
//         "W\r\n",
//         "W\n",
//         "W\r",
//         "W",
//         "WEIGHT\r\n",
//         "WEIGHT\n",
//         "WEIGHT\r",
//         "WEIGHT",

//         // Read commands
//         "R\r\n",
//         "R\n",
//         "R\r",
//         "R",
//         "READ\r\n",
//         "READ\n",
//         "READ\r",
//         "READ",

//         // Status/Query commands
//         "?\r\n",
//         "?\n",
//         "?\r",
//         "?",
//         "STATUS\r\n",
//         "STATUS\n",
//         "STATUS\r",
//         "STATUS",

//         // Tare/Zero commands
//         "T\r\n",
//         "T\n",
//         "T\r",
//         "T",
//         "TARE\r\n",
//         "TARE\n",
//         "TARE\r",
//         "TARE",
//         "Z\r\n",
//         "Z\n",
//         "Z\r",
//         "Z",
//         "ZERO\r\n",
//         "ZERO\n",
//         "ZERO\r",
//         "ZERO",

//         // Mode commands (some scales need to be in specific mode)
//         "MODE\r\n",
//         "MODE\n",
//         "MODE\r",
//         "MODE",
//         "CONT\r\n",
//         "CONT\n",
//         "CONT\r",
//         "CONT", // Continuous mode
//         "AUTO\r\n",
//         "AUTO\n",
//         "AUTO\r",
//         "AUTO", // Auto mode

//         // Data format commands
//         "FORMAT\r\n",
//         "FORMAT\n",
//         "FORMAT\r",
//         "FORMAT",
//         "UNIT\r\n",
//         "UNIT\n",
//         "UNIT\r",
//         "UNIT",

//         // Raw data commands
//         "RAW\r\n",
//         "RAW\n",
//         "RAW\r",
//         "RAW",
//         "DATA\r\n",
//         "DATA\n",
//         "DATA\r",
//         "DATA",
//       ];

//       for (const command of commands) {
//         try {
//           appendLog(`Testing command: "${command}" (${command.length} chars)`);
//           console.log(`Writing command: ${JSON.stringify(command)}`);

//           await connectedDevice.write(command);
//           appendLog(`Command sent: ${command.trim()}`);

//           // Wait for response with multiple timeouts
//           const waitTimes = [500, 1000, 2000];
//           let gotResponse = false;

//           for (const waitTime of waitTimes) {
//             await new Promise((resolve) => setTimeout(resolve, waitTime));

//             const data = await connectedDevice.read();
//             console.log(`Response after ${waitTime}ms:`, data);

//             if (data && data.length > 0) {
//               appendLog(`SUCCESS! Response to "${command.trim()}": ${data}`);
//               setWeight(data.trim());
//               gotResponse = true;
//               break;
//             }
//           }

//           if (gotResponse) {
//             return; // Stop after first successful response
//           } else {
//             appendLog(`No response for: ${command.trim()}`);
//           }
//         } catch (err) {
//           appendLog(`Command "${command.trim()}" failed: ${err.message}`);
//           console.error(`Command error:`, err);
//         }
//       }

//       appendLog("=== No commands produced valid responses ===");
//     }

//     // Test connection and basic communication
//     async function testConnection() {
//       if (!connectedDevice) {
//         Alert.alert("Error", "No device connected");
//         return;
//       }

//       try {
//         appendLog("=== Testing connection and communication ===");

//         // Test 1: Check connection status
//         const isConnected = connectedDevice.isConnected();
//         appendLog(`Connection status: ${JSON.stringify(isConnected)}`);
//         console.log("Device connected:", isConnected);

//         // Test 2: Get device info
//         appendLog(`Device name: ${connectedDevice.name || "Unknown"}`);
//         appendLog(`Device ID: ${connectedDevice.id}`);
//         appendLog(`Device address: ${connectedDevice.address || "Unknown"}`);

//         // Test 2.5: Check available methods on device
//         appendLog("=== Available methods on device ===");
//         const deviceMethods = Object.getOwnPropertyNames(connectedDevice);
//         appendLog(`Device methods: ${deviceMethods.join(", ")}`);
//         console.log("Device methods:", deviceMethods);

//         // Test 3: Try to write a simple test message
//         const testMessage = "TEST\r\n";
//         appendLog(`Sending test message: ${testMessage}`);
//         await connectedDevice.write(testMessage);
//         appendLog("Test message sent successfully");

//         // Test 4: Try to read immediately
//         const immediateData = await connectedDevice.read();
//         appendLog(
//           `Immediate read result: ${immediateData ? immediateData : "null"}`
//         );

//         // Test 5: Wait and read again
//         await new Promise((resolve) => setTimeout(resolve, 1000));
//         const delayedData = await connectedDevice.read();
//         appendLog(`Delayed read result: ${delayedData ? delayedData : "null"}`);

//         // Test 6: Check if data subscription is working
//         appendLog("Data subscription status: Active");
//         appendLog("Waiting for any incoming data...");

//         // Test 7: Try different read methods if available
//         if (typeof connectedDevice.readUntil === "function") {
//           try {
//             const readUntilData = await connectedDevice.readUntil("\n");
//             appendLog(
//               `readUntil result: ${readUntilData ? readUntilData : "null"}`
//             );
//           } catch (readUntilErr) {
//             appendLog(`readUntil failed: ${readUntilErr.message}`);
//           }
//         } else {
//           appendLog("readUntil method not available");
//         }

//         // Test 8: Try to read with different encodings if available
//         if (typeof connectedDevice.readWithEncoding === "function") {
//           try {
//             const utf8Data = await connectedDevice.readWithEncoding("utf8");
//             appendLog(`readWithEncoding(utf8): ${utf8Data ? utf8Data : "null"}`);
//           } catch (err) {
//             appendLog(`readWithEncoding failed: ${err.message}`);
//           }
//         }

//         // Test 9: Check if device has any data available
//         if (typeof connectedDevice.available === "function") {
//           try {
//             const available = await connectedDevice.available();
//             appendLog(`Available bytes: ${available}`);
//           } catch (err) {
//             appendLog(`available() failed: ${err.message}`);
//           }
//         }

//         appendLog("=== Connection test completed ===");
//       } catch (err) {
//         appendLog(`Connection test failed: ${err.message}`);
//         console.error("Connection test error:", err);
//       }
//     }

//     // Start continuous weight monitoring for Nisan scale
//     function startWeightMonitoring() {
//       if (!connectedDevice || isMonitoring) return;

//       setIsMonitoring(true);
//       appendLog("Started continuous weight monitoring");

//       monitoringIntervalRef.current = setInterval(async () => {
//         try {
//           await getWeight();
//         } catch (err) {
//           console.warn("Monitoring error:", err);
//         }
//       }, 2000); // Read every 2 seconds
//     }

//     // Stop continuous weight monitoring
//     function stopWeightMonitoring() {
//       if (monitoringIntervalRef.current) {
//         clearInterval(monitoringIntervalRef.current);
//         monitoringIntervalRef.current = null;
//       }
//       setIsMonitoring(false);
//       appendLog("Stopped weight monitoring");
//     }

//     // Check detailed device information
//     async function checkDeviceInfo() {
//       if (!connectedDevice) {
//         Alert.alert("Error", "No device connected");
//         return;
//       }

//       try {
//         appendLog("=== Detailed Device Information ===");

//         // Basic device info
//         appendLog(`Device Name: ${connectedDevice.name || "Unknown"}`);
//         appendLog(`Device ID: ${connectedDevice.id}`);
//         appendLog(`Device Address: ${connectedDevice.address || "Unknown"}`);

//         // Check connection status
//         const isConnected = connectedDevice.isConnected();
//         appendLog(`Connection Status: ${JSON.stringify(isConnected)}`);

//         // Check all available properties and methods
//         appendLog("=== Device Properties ===");
//         const deviceProps = Object.getOwnPropertyNames(connectedDevice);
//         deviceProps.forEach((prop) => {
//           try {
//             const value = connectedDevice[prop];
//             if (typeof value === "function") {
//               appendLog(`${prop}: [Function]`);
//             } else {
//               appendLog(`${prop}: ${JSON.stringify(value)}`);
//             }
//           } catch (err) {
//             appendLog(`${prop}: [Error accessing]`);
//           }
//         });

//         // Check if device has any specific methods for reading
//         const readMethods = [
//           "read",
//           "readUntil",
//           "readWithEncoding",
//           "available",
//           "getInputStream",
//           "getOutputStream",
//         ];
//         appendLog("=== Available Read Methods ===");
//         readMethods.forEach((method) => {
//           if (typeof connectedDevice[method] === "function") {
//             appendLog(`✓ ${method} is available`);
//           } else {
//             appendLog(`✗ ${method} is not available`);
//           }
//         });

//         // Try to get more device details if available
//         if (typeof connectedDevice.getDeviceInfo === "function") {
//           try {
//             const deviceInfo = await connectedDevice.getDeviceInfo();
//             appendLog(`Device Info: ${JSON.stringify(deviceInfo)}`);
//           } catch (err) {
//             appendLog(`getDeviceInfo failed: ${err.message}`);
//           }
//         }

//         // Check if device has any data waiting
//         if (typeof connectedDevice.available === "function") {
//           try {
//             const available = await connectedDevice.available();
//             appendLog(`Available bytes: ${available}`);
//           } catch (err) {
//             appendLog(`available() failed: ${err.message}`);
//           }
//         }

//         appendLog("=== Device Info Check Complete ===");
//       } catch (err) {
//         appendLog(`Device info check failed: ${err.message}`);
//         console.error("Device info error:", err);
//       }
//     }

//     // Try SPP-specific weight commands
//     async function trySPPWeightCommands() {
//       if (!connectedDevice) {
//         Alert.alert("Error", "No device connected");
//         return;
//       }

//       try {
//         appendLog("=== Trying SPP Weight Commands ===");

//         // SPP-specific commands for industrial scales
//         const sppCommands = [
//           // Standard SPP commands
//           "W\r\n", // Weight request
//           "R\r\n", // Read request
//           "?\r\n", // Status query
//           "T\r\n", // Tare
//           "Z\r\n", // Zero

//           // Extended SPP commands
//           "WEIGHT\r\n", // Full weight command
//           "READ\r\n", // Full read command
//           "STATUS\r\n", // Full status command
//           "TARE\r\n", // Full tare command
//           "ZERO\r\n", // Full zero command

//           // SPP control commands
//           "ON\r\n", // Turn on
//           "OFF\r\n", // Turn off
//           "RESET\r\n", // Reset
//           "CAL\r\n", // Calibrate
//           "MODE\r\n", // Mode change

//           // SPP data format commands
//           "FORMAT\r\n", // Format request
//           "UNIT\r\n", // Unit request
//           "SCALE\r\n", // Scale request
//           "DATA\r\n", // Data request
//         ];

//         for (let i = 0; i < sppCommands.length; i++) {
//           const command = sppCommands[i];
//           try {
//             appendLog(`SPP Command ${i + 1}: ${command.trim()}`);
//             console.log(`Sending SPP command: ${JSON.stringify(command)}`);

//             await connectedDevice.write(command);
//             appendLog(`SPP command sent: ${command.trim()}`);

//             // Wait for SPP response
//             await new Promise((resolve) => setTimeout(resolve, 1000));

//             // Check available bytes
//             const available = await connectedDevice.available();
//             appendLog(`Available bytes after SPP command: ${available}`);

//             if (available > 0) {
//               const data = await connectedDevice.read();
//               if (data && data.length > 0) {
//                 appendLog(`SUCCESS! SPP response: ${data}`);
//                 console.log("SPP data received:", data);
//                 const parsedWeight = parseNisanWeightData(data);
//                 setWeight(parsedWeight);
//                 appendLog(`Parsed SPP weight: ${parsedWeight}`);
//                 return;
//               }
//             } else {
//               appendLog(`No response to SPP command: ${command.trim()}`);
//             }
//           } catch (err) {
//             appendLog(`SPP command failed: ${err.message}`);
//             console.error("SPP command error:", err);
//           }
//         }

//         appendLog("=== SPP commands completed ===");
//         appendLog("No responses received from any SPP command");
//       } catch (err) {
//         appendLog(`SPP weight commands failed: ${err.message}`);
//         console.error("SPP weight commands error:", err);
//       }
//     }

//     // Test binary protocol commonly used with SPP
//     async function testBinaryProtocol() {
//       if (!connectedDevice) {
//         Alert.alert("Error", "No device connected");
//         return;
//       }

//       try {
//         appendLog("=== Testing Binary Protocol for SPP ===");

//         // Binary commands commonly used in industrial scales
//         const binaryCommands = [
//           // ASCII weight commands as binary
//           Buffer.from([0x57, 0x0d, 0x0a]), // "W\r\n"
//           Buffer.from([0x52, 0x0d, 0x0a]), // "R\r\n"
//           Buffer.from([0x3f, 0x0d, 0x0a]), // "?\r\n"
//           Buffer.from([0x54, 0x0d, 0x0a]), // "T\r\n"
//           Buffer.from([0x5a, 0x0d, 0x0a]), // "Z\r\n"

//           // Control characters
//           Buffer.from([0x01, 0x0d, 0x0a]), // SOH + CRLF
//           Buffer.from([0x02, 0x0d, 0x0a]), // STX + CRLF
//           Buffer.from([0x03, 0x0d, 0x0a]), // ETX + CRLF
//           Buffer.from([0x04, 0x0d, 0x0a]), // EOT + CRLF
//           Buffer.from([0x05, 0x0d, 0x0a]), // ENQ + CRLF

//           // Binary weight request protocols
//           Buffer.from([0x57, 0x45, 0x49, 0x47, 0x48, 0x54, 0x0d, 0x0a]), // "WEIGHT\r\n"
//           Buffer.from([0x52, 0x45, 0x41, 0x44, 0x0d, 0x0a]), // "READ\r\n"

//           // Industrial scale binary protocols
//           Buffer.from([0x01, 0x57, 0x0d, 0x0a]), // SOH + "W" + CRLF
//           Buffer.from([0x02, 0x52, 0x0d, 0x0a]), // STX + "R" + CRLF
//           Buffer.from([0x01, 0x03, 0x0d, 0x0a]), // SOH + ETX + CRLF

//           // Custom binary sequences
//           Buffer.from([0xaa, 0x55, 0x57, 0x0d, 0x0a]), // Sync + "W" + CRLF
//           Buffer.from([0x55, 0xaa, 0x52, 0x0d, 0x0a]), // Sync + "R" + CRLF
//         ];

//         for (let i = 0; i < binaryCommands.length; i++) {
//           const command = binaryCommands[i];
//           try {
//             appendLog(
//               `Binary Command ${i + 1}: ${Array.from(command)
//                 .map((b) => "0x" + b.toString(16).padStart(2, "0"))
//                 .join(" ")}`
//             );
//             console.log(`Sending binary command:`, command);

//             await connectedDevice.write(command);
//             appendLog(`Binary command sent`);

//             // Wait for binary response
//             await new Promise((resolve) => setTimeout(resolve, 1500));

//             // Check available bytes
//             const available = await connectedDevice.available();
//             appendLog(`Available bytes after binary command: ${available}`);

//             if (available > 0) {
//               const data = await connectedDevice.read();
//               if (data && data.length > 0) {
//                 appendLog(`SUCCESS! Binary response: ${data}`);
//                 console.log("Binary data received:", data);
//                 console.log(
//                   "Binary data as hex:",
//                   Array.from(data)
//                     .map((b) => "0x" + b.toString(16).padStart(2, "0"))
//                     .join(" ")
//                 );

//                 // Try to parse binary data
//                 const parsedWeight = parseBinaryWeightData(data);
//                 setWeight(parsedWeight);
//                 appendLog(`Parsed binary weight: ${parsedWeight}`);
//                 return;
//               }
//             } else {
//               appendLog(`No response to binary command ${i + 1}`);
//             }
//           } catch (err) {
//             appendLog(`Binary command ${i + 1} failed: ${err.message}`);
//             console.error("Binary command error:", err);
//           }
//         }

//         appendLog("=== Binary protocol test completed ===");
//         appendLog("No responses received from any binary command");
//       } catch (err) {
//         appendLog(`Binary protocol test failed: ${err.message}`);
//         console.error("Binary protocol test error:", err);
//       }
//     }

//     // Parse binary weight data
//     function parseBinaryWeightData(binaryData) {
//       if (!binaryData) return "No data";

//       console.log("Parsing binary data:", binaryData);
//       console.log("Binary data type:", typeof binaryData);
//       console.log("Binary data length:", binaryData.length);

//       // Try to convert to string first
//       let stringData;
//       if (typeof binaryData === "string") {
//         stringData = binaryData;
//       } else if (Buffer.isBuffer(binaryData)) {
//         stringData = binaryData.toString("utf8");
//       } else {
//         stringData = String(binaryData);
//       }

//       console.log("Converted to string:", stringData);

//       // Try to extract weight from string
//       const weightMatch = stringData.match(/(\d+\.?\d*)/);
//       if (weightMatch) {
//         const weight = weightMatch[1];
//         const weightNum = parseFloat(weight);
//         if (weightNum >= 0 && weightNum <= 100) {
//           return `${weight} kg`;
//         }
//       }

//       // If no numeric pattern, return raw data
//       return stringData.trim() || "Binary data received";
//     }

//     // Check SPP connection details and capabilities
//     async function checkSPPConnection() {
//       if (!connectedDevice) {
//         Alert.alert("Error", "No device connected");
//         return;
//       }

//       try {
//         appendLog("=== Checking SPP Connection Details ===");

//         // Check connection status
//         const isConnected = connectedDevice.isConnected();
//         appendLog(`Connection Status: ${JSON.stringify(isConnected)}`);

//         // Check device properties for SPP-related info
//         appendLog("=== Device SPP Properties ===");
//         const deviceProps = Object.getOwnPropertyNames(connectedDevice);
//         deviceProps.forEach((prop) => {
//           try {
//             const value = connectedDevice[prop];
//             if (typeof value === "function") {
//               appendLog(`${prop}: [Function]`);
//             } else {
//               appendLog(`${prop}: ${JSON.stringify(value)}`);
//             }
//           } catch (err) {
//             appendLog(`${prop}: [Error accessing]`);
//           }
//         });

//         // Check if device has UUID-related methods
//         const uuidMethods = [
//           "getUUID",
//           "getServiceUUID",
//           "getUUIDs",
//           "getServices",
//         ];
//         appendLog("=== UUID Methods Check ===");
//         uuidMethods.forEach((method) => {
//           if (typeof connectedDevice[method] === "function") {
//             appendLog(`✓ ${method} is available`);
//             try {
//               const result = connectedDevice[method]();
//               appendLog(`${method} result: ${JSON.stringify(result)}`);
//             } catch (err) {
//               appendLog(`${method} error: ${err.message}`);
//             }
//           } else {
//             appendLog(`✗ ${method} is not available`);
//           }
//         });

//         // Check native device properties
//         if (connectedDevice._nativeDevice) {
//           appendLog("=== Native Device Properties ===");
//           const nativeProps = Object.getOwnPropertyNames(
//             connectedDevice._nativeDevice
//           );
//           nativeProps.forEach((prop) => {
//             try {
//               const value = connectedDevice._nativeDevice[prop];
//               appendLog(`Native ${prop}: ${JSON.stringify(value)}`);
//             } catch (err) {
//               appendLog(`Native ${prop}: [Error accessing]`);
//             }
//           });
//         }

//         // Check if we can get connection details
//         if (typeof connectedDevice.getConnectionInfo === "function") {
//           try {
//             const connectionInfo = await connectedDevice.getConnectionInfo();
//             appendLog(`Connection Info: ${JSON.stringify(connectionInfo)}`);
//           } catch (err) {
//             appendLog(`getConnectionInfo failed: ${err.message}`);
//           }
//         }

//         // Check available bytes
//         const available = await connectedDevice.available();
//         appendLog(`Available bytes: ${available}`);

//         appendLog("=== SPP Connection Check Complete ===");
//       } catch (err) {
//         appendLog(`SPP connection check failed: ${err.message}`);
//         console.error("SPP connection check error:", err);
//       }
//     }

//     // Start raw data monitoring to catch any automatic data
//     function startRawDataMonitoring() {
//       if (!connectedDevice || isRawMonitoring) return;

//       setIsRawMonitoring(true);
//       appendLog("=== Started raw data monitoring ===");
//       appendLog("This will continuously check for any incoming data...");

//       rawMonitoringIntervalRef.current = setInterval(async () => {
//         try {
//           // Try to read any available data
//           const rawData = await connectedDevice.read();
//           if (rawData && rawData.length > 0) {
//             appendLog(`RAW DATA DETECTED: ${rawData}`);
//             console.log("Raw data received:", rawData);
//             console.log("Raw data type:", typeof rawData);
//             console.log("Raw data length:", rawData.length);

//             // Try to parse as weight
//             const parsedWeight = parseNisanWeightData(rawData);
//             setWeight(parsedWeight);
//             appendLog(`Parsed weight: ${parsedWeight}`);
//           } else {
//             // Log that we're checking but no data
//             console.log("Raw monitoring: No data available");
//           }
//         } catch (err) {
//           console.warn("Raw monitoring error:", err);
//           appendLog(`Raw monitoring error: ${err.message}`);
//         }
//       }, 1000); // Check every second
//     }

//     // Stop raw data monitoring
//     function stopRawDataMonitoring() {
//       if (rawMonitoringIntervalRef.current) {
//         clearInterval(rawMonitoringIntervalRef.current);
//         rawMonitoringIntervalRef.current = null;
//       }
//       setIsRawMonitoring(false);
//       appendLog("=== Stopped raw data monitoring ===");
//     }

//     function cleanupSubscription() {
//       try {
//         if (
//           dataSubscriptionRef.current &&
//           typeof dataSubscriptionRef.current.remove === "function"
//         ) {
//           dataSubscriptionRef.current.remove();
//           dataSubscriptionRef.current = null;
//         }
//       } catch (err) {
//         // ignore
//       }
//     }

//     async function disconnect() {
//       try {
//         cleanupSubscription();
//         if (connectedDevice) {
//           await connectedDevice.disconnect();
//           appendLog(
//             `Disconnected from ${connectedDevice.name || connectedDevice.id}`
//           );
//           setConnectedDevice(null);
//         }
//       } catch (err) {
//         console.warn("Disconnect error", err);
//       }
//     }
//     async function sendMessage() {
//       if (!connectedDevice) return;
//       try {
//         // write accepts a string or bytes depending on the device
//         await connectedDevice.write(outgoing + "\n");
//         appendLog(`OUT: ${outgoing}`);
//         setOutgoing("");
//       } catch (err) {
//         console.warn("Write error", err);
//         Alert.alert("Send error", String(err));
//       }
//     }

//     function appendLog(text) {
//       setLogs((prev) => [
//         `${new Date().toLocaleTimeString()} — ${text}`,
//         ...prev,
//       ]);

//       console.log("logs" + text);
//       console.log("logs2" + logs);
//     }

//     const renderDevice = ({ item }) => (
//       <View style={styles.deviceCard}>
//         <View style={{ flex: 1 }}>
//           <Text style={styles.deviceName}>{item.name || "Unnamed"}</Text>
//           <Text style={styles.deviceId}>{item.id}</Text>
//         </View>
//         <View style={styles.deviceButtons}>
//           <TouchableOpacity
//             style={styles.connectBtn}
//             onPress={() => connectToDevice(item)}
//             disabled={connectedDevice?.id === item.id}
//           >
//             <Text style={styles.btnText}>
//               {connectedDevice?.id === item.id ? "Connected" : "Connect"}
//             </Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     );

//     return (
//       <SafeAreaView style={styles.container}>
//         <View style={styles.header}>
//           <Text style={styles.title}>Bluetooth Classic Demo</Text>
//           <Button title="Refresh paired" onPress={loadPairedDevices} />
//         </View>

//         <View style={styles.section}>
//           <Text style={styles.sectionTitle}>Paired Devices</Text>
//           <FlatList
//             data={devices}
//             keyExtractor={(it) => it.id}
//             renderItem={renderDevice}
//             ListEmptyComponent={
//               <Text style={styles.empty}>
//                 No paired devices. Pair your device in Android Settings.
//               </Text>
//             }
//           />
//         </View>

//         <View style={styles.section}>
//           <Text style={styles.sectionTitle}>Connection</Text>
//           {connectedDevice ? (
//             <View>
//               <Text style={{ fontWeight: "600" }}>
//                 {connectedDevice.name || connectedDevice.id}
//               </Text>
//               <Button title="Disconnect" onPress={disconnect} />
//               <View style={{ height: 8 }} />
//               {/* <TextInput
//                 placeholder="Text to send"
//                 value={outgoing}
//                 onChangeText={setOutgoing}
//                 style={styles.input}
//               />
//               <Button title="Send" onPress={sendMessage} /> */}
//               <View style={styles.wtContainer}>
//                 <Button title="Get Weight" onPress={getWeight} />
//                 <View style={{ height: 8 }} />
//                 <Button
//                   title="Try Different Commands"
//                   onPress={tryWeightCommands}
//                 />
//                 <View style={{ height: 8 }} />
//                 <Button
//                   title={isMonitoring ? "Stop Monitoring" : "Start Monitoring"}
//                   onPress={
//                     isMonitoring ? stopWeightMonitoring : startWeightMonitoring
//                   }
//                   color={isMonitoring ? "#ff4444" : "#44ff44"}
//                 />
//                 <View style={{ height: 8 }} />
//                 <Button
//                   title="Test Connection"
//                   onPress={testConnection}
//                   color="#ff8800"
//                 />
//                 <View style={{ height: 8 }} />
//                 <Button
//                   title={
//                     isRawMonitoring ? "Stop Raw Monitoring" : "Monitor Raw Data"
//                   }
//                   onPress={
//                     isRawMonitoring
//                       ? stopRawDataMonitoring
//                       : startRawDataMonitoring
//                   }
//                   color={isRawMonitoring ? "#ff4444" : "#8800ff"}
//                 />
//                 <View style={{ height: 8 }} />
//                 <Button
//                   title="Check Device Info"
//                   onPress={checkDeviceInfo}
//                   color="#0088ff"
//                 />
//                 <View style={{ height: 8 }} />
//                 <Button
//                   title="SPP Weight Commands"
//                   onPress={trySPPWeightCommands}
//                   color="#ff6600"
//                 />
//                 <View style={{ height: 8 }} />
//                 <Button
//                   title="Binary Protocol Test"
//                   onPress={testBinaryProtocol}
//                   color="#6600ff"
//                 />
//                 <View style={{ height: 8 }} />
//                 <Button
//                   title="Check SPP Connection"
//                   onPress={checkSPPConnection}
//                   color="#ff0066"
//                 />
//                 <Text style={styles.weightText}>
//                   {weight ? `Weight: ${weight}` : "No weight yet"}
//                 </Text>
//                 {isMonitoring && (
//                   <Text style={styles.monitoringText}>
//                     🔄 Monitoring every 2 seconds
//                   </Text>
//                 )}
//                 {isRawMonitoring && (
//                   <Text style={styles.monitoringText}>
//                     📡 Raw data monitoring active
//                   </Text>
//                 )}
//               </View>
//             </View>
//           ) : (
//             <Text style={styles.empty}>No device connected</Text>
//           )}
//         </View>

//         <View style={[styles.section, { flex: 1 }]}>
//           <Text style={styles.sectionTitle}>Logs</Text>
//           <ScrollView style={styles.logBox}>
//             {logs.map((l, i) => (
//               <Text key={i} style={styles.logText}>
//                 {l}
//               </Text>
//             ))}
//           </ScrollView>
//         </View>
//       </SafeAreaView>
//     );
//   }

//   const styles = StyleSheet.create({
//     container: { flex: 1, backgroundColor: "#f7f8fa", padding: 12 },
//     wtContainer: {
//       // flex: 1,
//       justifyContent: "center",
//       alignItems: "center",
//     },
//     weightText: { marginTop: 20, fontSize: 20, fontWeight: "bold" },
//     monitoringText: {
//       marginTop: 8,
//       fontSize: 14,
//       color: "#666",
//       fontStyle: "italic",
//     },
//     header: {
//       flexDirection: "row",
//       justifyContent: "space-between",
//       alignItems: "center",
//       marginBottom: 8,
//     },
//     title: { fontSize: 20, fontWeight: "700" },
//     section: {
//       marginVertical: 8,
//       padding: 8,
//       backgroundColor: "#fff",
//       borderRadius: 10,
//       shadowColor: "#00000010",
//       elevation: 2,
//     },
//     sectionTitle: { fontSize: 16, fontWeight: "600", marginBottom: 8 },
//     deviceCard: {
//       flexDirection: "row",
//       alignItems: "center",
//       padding: 10,
//       borderBottomWidth: 1,
//       borderBottomColor: "#eee",
//     },
//     deviceName: { fontSize: 15, fontWeight: "600" },
//     deviceId: { fontSize: 12, color: "#666" },
//     deviceButtons: {},
//     connectBtn: {
//       backgroundColor: "#0b84ff",
//       paddingVertical: 8,
//       paddingHorizontal: 12,
//       borderRadius: 6,
//     },
//     btnText: { color: "#fff", fontWeight: "600" },
//     empty: { color: "#666" },
//     logBox: { maxHeight: 200 },
//     logText: { fontSize: 12, marginBottom: 6 },
//     input: {
//       borderWidth: 1,
//       borderColor: "#ddd",
//       borderRadius: 8,
//       padding: 8,
//       marginVertical: 6,
//     },
//   });

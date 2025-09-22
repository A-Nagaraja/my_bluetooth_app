import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";

import {
  StyleSheet,
  Text,
  View,
  PermissionsAndroid,
  TouchableOpacity,
  FlatList,
  NativeEventEmitter,
  NativeModules,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BluetoothClassic from "react-native-bluetooth-classic";

export default function App() {
  const [devices, setDevices] = useState([]);
  const [connectedDevice, setConnectedDevice] = useState(null);
  const [receivedData, setReceivedData] = useState([]);
  const [status, setStatus] = useState("Press to get paired devices.");
  const [isBluetoothOn, setIsBluetoothOn] = useState(false);

  const BluetoothEvent = new NativeEventEmitter(NativeModules.BluetoothClassic);

  useEffect(() => {
    requestPermissions();
    checkBluetoothStateAndRequestEnablement();
    // Listen for data from the connected Bluetooth device
    const subscription = BluetoothEvent.addListener("dataReceived", (event) => {
      console.log("Data received:", event);
      setReceivedData((prev) => [...prev, event.data]);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const requestPermissions = async () => {
    try {
      // Android specific permissions
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: "Location Permission",
          message: "Bluetooth classic requires location access.",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK",
        }
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        console.log("Location permission granted");
      } else {
        console.log("Location permission denied");
      }
    } catch (err) {
      console.warn(err);
    }
  };

  const checkBluetoothStateAndRequestEnablement = async () => {
    try {
      const isEnabled = await BluetoothClassic.isBluetoothEnabled();
      setIsBluetoothOn(isEnabled);
      if (!isEnabled) {
        Alert.alert(
          "Bluetooth is off",
          "Please turn on Bluetooth to connect to devices.",
          [
            {
              text: "Open Settings",
              onPress: () => {
                if (Platform.OS === "android") {
                  BluetoothClassic.openBluetoothSettings();
                } else {
                  // iOS requires manual action by the user
                  // You can provide a link to the settings app on iOS if needed
                }
              },
            },
            {
              text: "Cancel",
              onPress: () => console.log("Cancel Pressed"),
              style: "cancel",
            },
          ]
        );
      }
    } catch (error) {
      console.error("Error checking Bluetooth state:", error);
      setIsBluetoothOn(false);
    }
  };

  const getBondedDevices = async () => {
    try {
      if (!isBluetoothOn) {
        setStatus("Bluetooth is off. Please turn it on first.");
        return;
      }
      const bondedDevices = await BluetoothClassic.getBondedDevices();
      setDevices(bondedDevices);
      setStatus(`Found ${bondedDevices.length} paired devices.`);
    } catch (error) {
      setStatus(`Error getting devices: ${error.message}`);
    }
  };

  const connectToDevice = async (device) => {
    try {
      if (!isBluetoothOn) {
        setStatus("Bluetooth is off. Please turn it on first.");
        return;
      }
      const connection = await BluetoothClassic.connect(device.address);
      setConnectedDevice(connection);
      setStatus(`Connected to ${connection.name}`);
    } catch (error) {
      setStatus(`Failed to connect: ${error.message}`);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View>
        <StatusBar style="auto" />
        <Text>{status}</Text>
        <TouchableOpacity onPress={getBondedDevices}>
          <Text>Get Paired Devices</Text>
        </TouchableOpacity>
        <FlatList
          data={devices}
          keyExtractor={(item) => item.address}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => connectToDevice(item)}>
              <Text>{item.name}</Text>
            </TouchableOpacity>
          )}
        />
        {connectedDevice && (
          <View>
            <Text>Connected to: {connectedDevice.name}</Text>
            <Text>Received Data:</Text>
            <FlatList
              data={receivedData}
              renderItem={({ item }) => <Text>{item}</Text>}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});

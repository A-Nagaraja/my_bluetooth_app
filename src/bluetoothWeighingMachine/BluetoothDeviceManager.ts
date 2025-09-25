import BluetoothSerial from "react-native-bluetooth-classic";
import { PermissionsAndroid, Platform } from "react-native";

export interface BluetoothDevice {
  id: string;
  name: string;
  address: string;
}

export class BluetoothDeviceManager {
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === "android") {
      const permissions = [
        PermissionsAndroid.PERMISSIONS.BLUETOOTH,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADMIN,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
      ];

      // Add Android 12+ permissions
      if (Platform.Version >= 31) {
        permissions.push(
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN
        );
      }

      const granted = await PermissionsAndroid.requestMultiple(permissions);
      return Object.values(granted).every(
        (permission) => permission === PermissionsAndroid.RESULTS.GRANTED
      );
    }
    return true; // iOS permissions are handled in Info.plist
  }

  async isBluetoothEnabled(): Promise<boolean> {
    return await BluetoothSerial.isEnabled();
  }

  async enableBluetooth(): Promise<boolean> {
    return await BluetoothSerial.enable();
  }

  async getPairedDevices(): Promise<BluetoothDevice[]> {
    try {
      const devices = await BluetoothSerial.list();
      return devices.map((device) => ({
        id: device.id,
        name: device.name || "Unknown Device",
        address: device.id,
      }));
    } catch (error) {
      console.error("Error getting paired devices:", error);
      return [];
    }
  }

  async findDeviceByName(
    devices: BluetoothDevice[],
    name: string
  ): Promise<BluetoothDevice | null> {
    return devices.find((device) => device.name === name) || null;
  }
}

export default new BluetoothDeviceManager();

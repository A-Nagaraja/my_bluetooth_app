import BluetoothSerial from "react-native-bluetooth-classic";

export enum WeighingMachineType {
  UNKNOWN = "UNKNOWN",
  ESSAE = "ESSAE",
  NISSAN = "NISSAN",
}

export enum BluetoothResponseType {
  SUCCESS = "SUCCESS",
  NO_DATA = "NO_DATA",
  TIME_OUT = "TIME_OUT",
  ERROR = "ERROR",
}

export interface WeightCallback {
  (
    weight: number,
    responseType: BluetoothResponseType,
    errorMessage: string
  ): void;
}

export interface MessageCallback {
  (message: string, responseType: BluetoothResponseType): void;
}

export interface ConnectionCallback {
  (isConnected: boolean, errorMessage?: string): void;
}

class BluetoothService {
  private static readonly UUID = "00001101-0000-1000-8000-00805F9B34FB";
  private static readonly TIMEOUT_DURATION = 5000; // 5 seconds
  private static readonly ERROR_STRING = "ERROR";

  private isConnected = false;
  private timeoutId: NodeJS.Timeout | null = null;
  private breakListenLoop = false;

  async connectToDevice(
    deviceId: string,
    callback: ConnectionCallback
  ): Promise<void> {
    try {
      await BluetoothSerial.connect(deviceId);
      this.isConnected = true;
      callback(true);
    } catch (error) {
      this.isConnected = false;
      callback(false, error.message);
    }
  }

  async disconnect(callback: (success: boolean) => void): Promise<void> {
    try {
      await BluetoothSerial.disconnect();
      this.isConnected = false;
      callback(true);
    } catch (error) {
      callback(false);
    }
  }

  async sendDataAndForget(
    data: string,
    callback: MessageCallback
  ): Promise<void> {
    if (!this.isConnected) {
      callback("", BluetoothResponseType.ERROR);
      return;
    }

    try {
      await BluetoothSerial.write(data);
      callback("", BluetoothResponseType.SUCCESS);
    } catch (error) {
      callback("", BluetoothResponseType.ERROR);
    }
  }

  async sendData(
    data: string,
    endCommand: string,
    startBytes: string,
    endBytes: string,
    callback: MessageCallback,
    liveMessagesCallback: (message: string) => void
  ): Promise<void> {
    if (!this.isConnected) {
      callback("", BluetoothResponseType.ERROR);
      return;
    }

    try {
      // Send start command
      await BluetoothSerial.write(data);

      // Start listening with timeout
      this.breakListenLoop = false;
      const result = await this.listenForData(
        endCommand,
        startBytes,
        endBytes,
        liveMessagesCallback
      );

      // Send stop command
      await BluetoothSerial.write(endCommand);

      if (result.isEmpty) {
        callback("", BluetoothResponseType.TIME_OUT);
      } else {
        callback(result.data, BluetoothResponseType.SUCCESS);
      }
    } catch (error) {
      callback("", BluetoothResponseType.ERROR);
    }
  }

  private async listenForData(
    endCommand: string,
    startBytes: string,
    endBytes: string,
    liveMessagesCallback: (message: string) => void
  ): Promise<{ data: string; isEmpty: boolean }> {
    return new Promise((resolve) => {
      let buffer = "";
      let startReady = false;
      let hasData = false;

      const timeout = setTimeout(() => {
        this.breakListenLoop = true;
        resolve({ data: "", isEmpty: true });
      }, BluetoothService.TIMEOUT_DURATION);

      const subscription = BluetoothSerial.on("read", (data: string) => {
        if (this.breakListenLoop) {
          clearTimeout(timeout);
          subscription.remove();
          resolve({ data: "", isEmpty: true });
          return;
        }

        liveMessagesCallback(data);

        if (data.includes(BluetoothService.ERROR)) {
          clearTimeout(timeout);
          subscription.remove();
          resolve({ data: "", isEmpty: true });
          return;
        }

        const startIndex = data.indexOf(startBytes);
        if (startIndex !== -1) {
          startReady = true;
          buffer = "";
          const tempBuffer = data.substring(startIndex);

          if (tempBuffer.includes(BluetoothService.ERROR)) {
            clearTimeout(timeout);
            subscription.remove();
            resolve({ data: "", isEmpty: true });
            return;
          }
        } else if (!startReady) {
          return;
        }

        const endIndex = data.indexOf(endBytes);
        if (endIndex !== -1) {
          const finalData = data.substring(0, endIndex);
          buffer += finalData;

          if (buffer.includes(BluetoothService.ERROR)) {
            clearTimeout(timeout);
            subscription.remove();
            resolve({ data: "", isEmpty: true });
          } else {
            clearTimeout(timeout);
            subscription.remove();
            hasData = true;
            resolve({ data: buffer, isEmpty: false });
          }
        } else {
          buffer += data;
        }
      });
    });
  }

  breakListenLoop(): void {
    this.breakListenLoop = true;
  }

  connected(): boolean {
    return this.isConnected;
  }
}

export default new BluetoothService();

package com.agrivextech.receiptprinter

import android.annotation.SuppressLint
import android.bluetooth.BluetoothManager
import android.content.Context
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.IOException
import java.net.InetSocketAddress
import java.net.Socket
import java.util.UUID

private const val CONNECT_TIMEOUT_MS = 8000

/** Closing the link at once drops what a slow Bluetooth printer still holds. */
private const val SETTLE_MS = 600L

/** The serial port service every Bluetooth receipt printer offers. */
private val SERIAL_PORT = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB")

class PrinterUnreachable(cause: IOException) :
  CodedException("PRINTER_UNREACHABLE", "The printer did not answer", cause)

class BluetoothOff : CodedException("BLUETOOTH_OFF", "Bluetooth is off", null)

/** Sends finished receipts, as raw bytes, to a printer on the network or paired by Bluetooth. */
class ReceiptPrinterModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ReceiptPrinter")

    AsyncFunction("pairedDevices") {
      bluetooth().bondedDevices.map { mapOf("name" to (it.name ?: it.address), "address" to it.address) }
    }

    AsyncFunction("printOverNetwork") { host: String, port: Int, data: ByteArray ->
      reach {
        Socket().use { socket ->
          socket.connect(InetSocketAddress(host, port), CONNECT_TIMEOUT_MS)
          socket.getOutputStream().apply { write(data); flush() }
        }
      }
    }

    AsyncFunction("printOverBluetooth") { address: String, data: ByteArray ->
      val device = bluetooth().getRemoteDevice(address)
      reach {
        device.createRfcommSocketToServiceRecord(SERIAL_PORT).use { socket ->
          socket.connect()
          socket.outputStream.apply { write(data); flush() }
          Thread.sleep(SETTLE_MS)
        }
      }
    }
  }

  /** The app asks for the Bluetooth permission before it calls anything here. */
  @SuppressLint("MissingPermission")
  private fun bluetooth() =
    (appContext.reactContext?.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager)
      ?.adapter
      ?.takeIf { it.isEnabled }
      ?: throw BluetoothOff()

  private fun reach(send: () -> Unit) {
    try {
      send()
    } catch (error: IOException) {
      throw PrinterUnreachable(error)
    }
  }
}

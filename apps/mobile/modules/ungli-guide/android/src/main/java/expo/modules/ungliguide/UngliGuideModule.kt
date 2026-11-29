package expo.modules.ungliguide

import android.content.Intent
import android.provider.Settings
import android.view.KeyEvent
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.exception.Exceptions

class UngliGuideModule : Module() {
  private val context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private var overlay: OverlayController? = null
  private var volumeDownDownAt: Long = 0

  override fun definition() = ModuleDefinition {
    Name("UngliGuide")

    Events("onStopPressed", "onVolumeKill", "onAccessibilityEvent")

    OnCreate {
      overlay = OverlayController(context).also { ctrl ->
        ctrl.onStop = {
          sendEvent("onStopPressed", mapOf("source" to "overlay"))
        }
      }
    }

    OnDestroy {
      overlay?.hideAll()
      overlay = null
    }

    Function("isAccessibilityEnabled") {
      GuideAccessibilityService.instance != null
    }

    Function("canDrawOverlays") {
      overlay?.canDrawOverlays() ?: false
    }

    AsyncFunction("openAccessibilitySettings") {
      val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      context.startActivity(intent)
    }

    AsyncFunction("openOverlaySettings") {
      val intent = Intent(
        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
        android.net.Uri.parse("package:${context.packageName}"),
      ).apply { addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) }
      context.startActivity(intent)
    }

    AsyncFunction("dumpAccessibilityTree") { maxDepth: Int?, maxNodes: Int? ->
      val service = GuideAccessibilityService.instance
        ?: throw Exception("AccessibilityService not enabled")
      val started = System.nanoTime()
      val dump = service.dumpTreeJson(maxDepth ?: 12, maxNodes ?: 400)
      val toJsMs = (System.nanoTime() - started) / 1_000_000.0
      dump.put("toJsMs", toJsMs)
      dump.toString()
    }

    AsyncFunction("showGuideCircle") { left: Int, top: Int, right: Int, bottom: Int ->
      overlay?.showCircle(left, top, right, bottom)
      overlay?.showStopButton()
    }

    AsyncFunction("hideGuideOverlay") {
      overlay?.hideAll()
    }

    // Volume-down hold kill switch (Phase 1). Host activity should forward key events if available.
    AsyncFunction("notifyKeyEvent") { keyCode: Int, action: Int ->
      if (keyCode != KeyEvent.KEYCODE_VOLUME_DOWN) return@AsyncFunction
      when (action) {
        KeyEvent.ACTION_DOWN -> {
          if (volumeDownDownAt == 0L) volumeDownDownAt = System.currentTimeMillis()
          val held = System.currentTimeMillis() - volumeDownDownAt
          if (held >= 2000) {
            volumeDownDownAt = 0
            overlay?.hideAll()
            sendEvent("onVolumeKill", mapOf("heldMs" to held))
          }
        }
        KeyEvent.ACTION_UP -> volumeDownDownAt = 0
      }
    }
  }
}

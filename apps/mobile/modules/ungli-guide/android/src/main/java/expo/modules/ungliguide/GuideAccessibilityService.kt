package expo.modules.ungliguide

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityServiceInfo
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import org.json.JSONArray
import org.json.JSONObject

/**
 * Reads the on-screen UI tree for Dikhao guidance (Phase 0 dump + later StepEngine).
 * Never performs clicks in v1.
 */
class GuideAccessibilityService : AccessibilityService() {
  override fun onServiceConnected() {
    super.onServiceConnected()
    instance = this
    serviceInfo = serviceInfo?.apply {
      eventTypes = AccessibilityEvent.TYPES_ALL_MASK
      feedbackType = AccessibilityServiceInfo.FEEDBACK_GENERIC
      flags = flags or
        AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS or
        AccessibilityServiceInfo.FLAG_RETRIEVE_INTERACTIVE_WINDOWS
      notificationTimeout = 50
    }
  }

  override fun onAccessibilityEvent(event: AccessibilityEvent?) {
    lastEventType = event?.eventType
    lastEventPackage = event?.packageName?.toString()
    lastEventAtMs = System.currentTimeMillis()
  }

  override fun onInterrupt() {}

  override fun onDestroy() {
    if (instance === this) instance = null
    super.onDestroy()
  }

  fun dumpTreeJson(maxDepth: Int = 12, maxNodes: Int = 400): JSONObject {
    val started = System.nanoTime()
    val root = rootInActiveWindow
    val nodes = JSONArray()
    var count = 0

    fun walk(node: AccessibilityNodeInfo?, depth: Int) {
      if (node == null || depth > maxDepth || count >= maxNodes) return
      count += 1
      val rect = android.graphics.Rect()
      node.getBoundsInScreen(rect)
      val obj = JSONObject()
        .put("depth", depth)
        .put("className", node.className?.toString())
        .put("text", node.text?.toString())
        .put("contentDescription", node.contentDescription?.toString())
        .put("viewId", node.viewIdResourceName)
        .put("clickable", node.isClickable)
        .put("enabled", node.isEnabled)
        .put("focused", node.isFocused)
        .put("packageName", node.packageName?.toString())
        .put(
          "bounds",
          JSONObject()
            .put("left", rect.left)
            .put("top", rect.top)
            .put("right", rect.right)
            .put("bottom", rect.bottom),
        )
      nodes.put(obj)
      for (i in 0 until node.childCount) {
        walk(node.getChild(i), depth + 1)
      }
    }

    walk(root, 0)
    val elapsedMs = (System.nanoTime() - started) / 1_000_000.0
    return JSONObject()
      .put("capturedAtMs", System.currentTimeMillis())
      .put("dumpMs", elapsedMs)
      .put("nodeCount", count)
      .put("packageName", root?.packageName?.toString())
      .put("nodes", nodes)
      .put(
        "lastEvent",
        JSONObject()
          .put("type", lastEventType)
          .put("packageName", lastEventPackage)
          .put("atMs", lastEventAtMs),
      )
  }

  companion object {
    @Volatile
    var instance: GuideAccessibilityService? = null
      private set

    @Volatile
    var lastEventType: Int? = null

    @Volatile
    var lastEventPackage: String? = null

    @Volatile
    var lastEventAtMs: Long = 0
  }
}

package expo.modules.ungliguide

import android.content.Context
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.FrameLayout

/**
 * Draws a non-intercepting glow circle over a target + a large Stop button.
 * Circle uses FLAG_NOT_TOUCHABLE so the elder taps the real app underneath.
 */
class OverlayController(private val context: Context) {
  private val windowManager = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
  private var circleView: View? = null
  private var stopView: View? = null
  var onStop: (() -> Unit)? = null

  fun canDrawOverlays(): Boolean =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
      Settings.canDrawOverlays(context)
    } else {
      true
    }

  fun showCircle(left: Int, top: Int, right: Int, bottom: Int) {
    hideCircle()
    if (!canDrawOverlays()) return

    val width = (right - left).coerceAtLeast(48)
    val height = (bottom - top).coerceAtLeast(48)
    val pad = 12
    val view = View(context).apply {
      background = GradientDrawable().apply {
        shape = GradientDrawable.OVAL
        setStroke(8, Color.parseColor("#F28A1B"))
        setColor(Color.parseColor("#33F28A1B"))
      }
      // Never steal touches meant for the app underneath.
      importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO
    }

    val params = WindowManager.LayoutParams(
      width + pad * 2,
      height + pad * 2,
      overlayType(),
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
        WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or
        WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.TRANSLUCENT,
    ).apply {
      gravity = Gravity.TOP or Gravity.START
      x = left - pad
      y = top - pad
    }

    windowManager.addView(view, params)
    circleView = view
  }

  fun showStopButton() {
    if (stopView != null || !canDrawOverlays()) return

    val button = Button(context).apply {
      text = "रुको  Stop"
      textSize = 20f
      setBackgroundColor(Color.parseColor("#1F2A5A"))
      setTextColor(Color.parseColor("#FFF7EA"))
      setOnClickListener { onStop?.invoke() }
    }

    val container = FrameLayout(context).apply {
      addView(
        button,
        FrameLayout.LayoutParams(
          FrameLayout.LayoutParams.MATCH_PARENT,
          FrameLayout.LayoutParams.WRAP_CONTENT,
        ),
      )
    }

    val params = WindowManager.LayoutParams(
      WindowManager.LayoutParams.MATCH_PARENT,
      WindowManager.LayoutParams.WRAP_CONTENT,
      overlayType(),
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
        WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.TRANSLUCENT,
    ).apply {
      gravity = Gravity.BOTTOM
      y = 24
    }

    windowManager.addView(container, params)
    stopView = container
  }

  fun hideCircle() {
    circleView?.let {
      runCatching { windowManager.removeView(it) }
    }
    circleView = null
  }

  fun hideAll() {
    hideCircle()
    stopView?.let {
      runCatching { windowManager.removeView(it) }
    }
    stopView = null
  }

  private fun overlayType(): Int =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
    } else {
      @Suppress("DEPRECATION")
      WindowManager.LayoutParams.TYPE_PHONE
    }
}

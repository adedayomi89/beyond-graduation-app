package academy.learnovia.beyondgraduation;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintJob;
import android.print.PrintManager;
import android.webkit.WebView;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Lets the Hub's "Print or save as PDF" buttons open Android's print dialog (which includes "Save as PDF"). */
@CapacitorPlugin(name = "Print")
public class PrintPlugin extends Plugin {

    @PluginMethod
    public void print(final PluginCall call) {
        final String name = call.getString("name", "Beyond Graduation");
        getActivity().runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    WebView webView = getBridge().getWebView();
                    PrintManager manager = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                    PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter(name);
                    final PrintJob job = manager.print(name, adapter, new PrintAttributes.Builder().build());
                    final Handler handler = new Handler(Looper.getMainLooper());
                    handler.postDelayed(new Runnable() {
                        @Override
                        public void run() {
                            if (job.isCompleted() || job.isFailed() || job.isCancelled()) {
                                call.resolve();
                            } else {
                                handler.postDelayed(this, 700);
                            }
                        }
                    }, 700);
                } catch (Exception e) {
                    call.reject("Could not open the print dialog");
                }
            }
        });
    }
}

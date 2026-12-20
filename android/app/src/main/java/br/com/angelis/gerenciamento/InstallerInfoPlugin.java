package br.com.angelis.gerenciamento;

import android.content.pm.InstallSourceInfo;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Informa de onde o app foi instalado (Play Store x instalação lateral).
 * Usado pelo botão Atualizar: instalações da Google Play abrem a listagem
 * da loja em vez de baixar APK (política do Google Play).
 */
@CapacitorPlugin(name = "InstallerInfo")
public class InstallerInfoPlugin extends Plugin {
    @PluginMethod
    public void getInfo(PluginCall call) {
        String installer = "";
        try {
            String pkg = getContext().getPackageName();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                InstallSourceInfo source = getContext().getPackageManager().getInstallSourceInfo(pkg);
                if (source != null && source.getInstallingPackageName() != null) {
                    installer = source.getInstallingPackageName();
                }
            } else {
                String legacy = getContext().getPackageManager().getInstallerPackageName(pkg);
                if (legacy != null) installer = legacy;
            }
        } catch (Exception e) {
            installer = "";
        }
        JSObject ret = new JSObject();
        ret.put("installer", installer);
        ret.put("playStore", "com.android.vending".equals(installer));
        call.resolve(ret);
    }
}

/* Chỉnh dự án Android, iOS do Capacitor sinh ra: số phiên bản, chữ kí, quyền riêng tư. */
'use strict';
const fs = require('fs'), path = require('path');
const V = require('./package.json').version, SO = Number(process.env.SO_BAN || 0) || Math.floor(Date.now() / 3600000) - 495000;
const sua = (f, ds) => { /* chạy lại nhiều lần không hỏng */ if (fs.existsSync(f) && /Bang Xanh da chinh/.test(fs.readFileSync(f, 'utf8'))) return true; if (!fs.existsSync(f)) return false; let s = fs.readFileSync(f, 'utf8'); for (const [a, b, bat] of ds) { const t = s.replace(a, b); if (t === s && bat) throw new Error('Không sửa được ' + f + ': ' + a); s = t; } fs.writeFileSync(f, s); console.log('Đã chỉnh ' + f); return true; };
const g = path.join(__dirname, 'android', 'app', 'build.gradle');
sua(g, [
  [/versionCode\s*=?\s*\d+/, 'versionCode ' + SO, true], [/versionName\s*=?\s*"[^"]*"/, 'versionName "' + V + '"', true],
  [/buildTypes\s*\{/, `signingConfigs {
        phathanh {
            def khoa = System.getenv("KHOA_TEP")
            if (khoa) {
                storeFile file(khoa)
                storePassword System.getenv("KHOA_MK")
                keyAlias System.getenv("KHOA_TEN") ?: "bangxanh"
                keyPassword System.getenv("KHOA_MK")
            }
        }
    }
    buildTypes {`, true],
  [/release\s*\{/, 'release {\n            signingConfig System.getenv("KHOA_TEP") ? signingConfigs.phathanh : signingConfigs.debug', true],
  [/$/, '\n// Bang Xanh da chinh\n']
]);
/* Không sao lưu dữ liệu ứng dụng lên đám mây của máy (có mã phiên đăng nhập) */
sua(path.join(__dirname, 'android', 'app', 'src', 'main', 'AndroidManifest.xml'), [[/android:allowBackup="true"/, 'android:allowBackup="false"']]);
const pb = path.join(__dirname, 'ios', 'App', 'App.xcodeproj', 'project.pbxproj');
sua(pb, [[/MARKETING_VERSION = [^;]+;/g, 'MARKETING_VERSION = ' + V + ';'], [/CURRENT_PROJECT_VERSION = [^;]+;/g, 'CURRENT_PROJECT_VERSION = ' + SO + ';']]);
const pl = path.join(__dirname, 'ios', 'App', 'App', 'Info.plist');
if (fs.existsSync(pl) && !/ITSAppUsesNonExemptEncryption/.test(fs.readFileSync(pl, 'utf8'))) sua(pl, [[/<dict>/, '<dict>\n\t<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>\n\t<key>CFBundleDevelopmentRegion</key>\n\t<string>vi</string>', true], [/<key>CFBundleDevelopmentRegion<\/key>\s*<string>(?!vi)[^<]*<\/string>/, '']]);

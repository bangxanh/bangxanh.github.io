#!/bin/bash
# Cài bản vừa dựng lên máy ảo Android, mở ứng dụng, chụp màn hình và xem nhật kí lỗi
set -x
mkdir -p app/anh
adb install -r app/ra/*.apk
adb shell am start -W -n net.bangxanh.app/.MainActivity
sleep 20
adb exec-out screencap -p > app/anh/1-mo-ung-dung.png
adb shell input tap 540 1500; sleep 6
adb exec-out screencap -p > app/anh/2-cham.png
adb shell svc wifi disable; adb shell svc data disable; sleep 3
adb shell am force-stop net.bangxanh.app; adb shell am start -W -n net.bangxanh.app/.MainActivity; sleep 12
adb exec-out screencap -p > app/anh/3-mat-mang.png
adb logcat -d -s Capacitor Capacitor/Console chromium AndroidRuntime | tail -80 > app/anh/nhat-ki.txt
cat app/anh/nhat-ki.txt

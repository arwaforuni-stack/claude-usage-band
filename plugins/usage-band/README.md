# usage-band

إضافة لـ Claude Code تعرض شريطاً فوق مربع الكتابة يبيّن نسبة استهلاك حدود اشتراك Claude (نافذة الخمس ساعات والنافذة الأسبوعية) مع الوقت المتبقي حتى إعادة التعيين. يتلوّن الشريط بالأخضر ثم الأصفر من 70% ثم الأحمر من 90%.

A Claude Code mod that shows your Claude subscription rate-limit usage (5-hour and weekly windows) as colored bars above the prompt, with time until each window resets.

## التثبيت

داخل Claude Code:

```
/plugin marketplace add arwaforuni-stack/claude-usage-band
/plugin install usage-band@claude-usage-band
```

يتطلب اشتراك Claude (Pro أو Max)، ويظهر بعد أول ردّ في الجلسة.

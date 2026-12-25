# Keep kotlinx.serialization serializers if minification is enabled later
-keepattributes *Annotation*, InnerClasses
-dontnote kotlinx.serialization.AnnotationsKt

-keepclassmembers class kotlinx.serialization.json.** {
    *** Companion;
}
-keepclasseswithmembers class kotlinx.serialization.json.** {
    kotlinx.serialization.KSerializer serializer(...);
}
-keep,includedescriptorclasses class com.vocabulary504.app.data.**$$serializer { *; }
-keepclassmembers class com.vocabulary504.app.data.** {
    *** Companion;
}
-keepclasseswithmembers class com.vocabulary504.app.data.** {
    kotlinx.serialization.KSerializer serializer(...);
}

import 'package:material_ui/material_ui.dart';

/// V12 tokens mirrored from packages/ui/src/tokens.css.
ThemeData suffaTheme(Brightness brightness, Locale locale) {
  final dark = brightness == Brightness.dark;
  final surface = dark ? const Color(0xff0c2552) : Colors.white;
  final background = dark ? const Color(0xff061532) : const Color(0xfff5f9ff);
  final ink = dark ? const Color(0xffeef4ff) : const Color(0xff0b1f4b);
  final muted = dark ? const Color(0xffa3b6d9) : const Color(0xff5a6b85);
  final primary = dark ? const Color(0xff7fb0ff) : const Color(0xff0859df);
  final border = dark ? const Color(0xff1b3b75) : const Color(0xffdfe9f8);
  final scheme =
      ColorScheme.fromSeed(
        seedColor: const Color(0xff0859df),
        brightness: brightness,
      ).copyWith(
        primary: primary,
        onPrimary: dark ? const Color(0xff061532) : Colors.white,
        surface: surface,
        onSurface: ink,
        onSurfaceVariant: muted,
        secondary: dark ? const Color(0xff6fe3bb) : const Color(0xff157a58),
        outlineVariant: border,
        primaryContainer: dark
            ? const Color(0xff0e2a5e)
            : const Color(0xffe8f1ff),
        onPrimaryContainer: primary,
        error: dark ? const Color(0xffffb4ab) : const Color(0xffb91c1c),
      );
  final malayalam = locale.languageCode == 'ml';
  final base = ThemeData(
    colorScheme: scheme,
    scaffoldBackgroundColor: background,
    fontFamily: malayalam ? 'Anek Malayalam' : 'Inter',
    fontFamilyFallback: const ['Anek Malayalam', 'Noto Naskh Arabic'],
    useMaterial3: true,
  );
  final heading = malayalam ? 'Anek Malayalam' : 'Poppins';
  return base.copyWith(
    appBarTheme: AppBarTheme(backgroundColor: background, foregroundColor: ink),
    cardTheme: CardThemeData(
      color: surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
        side: BorderSide(color: border),
      ),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: surface,
      indicatorColor: scheme.primaryContainer,
      labelBehavior: NavigationDestinationLabelBehavior.alwaysHide,
    ),
    textTheme: base.textTheme.copyWith(
      headlineSmall: base.textTheme.headlineSmall?.copyWith(
        fontFamily: heading,
        fontWeight: FontWeight.w600,
      ),
      titleLarge: base.textTheme.titleLarge?.copyWith(
        fontFamily: heading,
        fontWeight: FontWeight.w600,
      ),
      bodyMedium: base.textTheme.bodyMedium?.copyWith(
        fontSize: malayalam ? 18 : 16,
        height: malayalam ? 1.7 : 1.45,
      ),
    ),
  );
}

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../l10n/app_localizations.dart';
import 'app.dart';

final routerProvider = Provider<GoRouter>((ref) {
  final router = GoRouter(
    initialLocation: '/home',
    routes: [
      ShellRoute(
        builder: (context, state, child) => _Shell(
          selected: _tabs.indexWhere((tab) => tab.path == state.uri.path),
          child: child,
        ),
        routes: [
          for (final tab in _tabs)
            GoRoute(
              path: tab.path,
              builder: (context, state) => _Placeholder(tab: tab),
            ),
        ],
      ),
    ],
  );
  ref.onDispose(router.dispose);
  return router;
});

enum _Tab {
  home('/home', Icons.home_outlined),
  classes('/classes', Icons.play_circle_outline),
  schedule('/schedule', Icons.calendar_today_outlined),
  doubts('/doubts', Icons.chat_bubble_outline),
  profile('/profile', Icons.person_outline);

  const _Tab(this.path, this.icon);
  final String path;
  final IconData icon;

  String label(AppLocalizations text) => switch (this) {
    home => text.home,
    classes => text.classes,
    schedule => text.schedule,
    doubts => text.doubts,
    profile => text.profile,
  };
}

const _tabs = _Tab.values;

class _Shell extends ConsumerWidget {
  const _Shell({required this.selected, required this.child});

  final int selected;
  final Widget child;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final text = AppLocalizations.of(context)!;
    final locale = ref.watch(localeProvider);
    return Scaffold(
      appBar: AppBar(
        title: Text(text.appTitle),
        actions: [
          PopupMenuButton<Locale>(
            tooltip: text.language,
            initialValue: locale,
            icon: const Icon(Icons.language),
            onSelected: ref.read(localeProvider.notifier).select,
            itemBuilder: (context) => [
              PopupMenuItem(
                value: const Locale('ml'),
                child: Text(text.malayalam),
              ),
              PopupMenuItem(
                value: const Locale('en'),
                child: Text(text.english),
              ),
            ],
          ),
        ],
      ),
      body: SafeArea(bottom: false, child: child),
      bottomNavigationBar: NavigationBar(
        selectedIndex: selected < 0 ? 0 : selected,
        onDestinationSelected: (index) => context.go(_tabs[index].path),
        destinations: [
          for (final tab in _tabs)
            NavigationDestination(icon: Icon(tab.icon), label: tab.label(text)),
        ],
      ),
    );
  }
}

/// Feature screens replace these placeholders in their own issues.
class _Placeholder extends StatelessWidget {
  const _Placeholder({required this.tab});
  final _Tab tab;

  @override
  Widget build(BuildContext context) {
    final text = AppLocalizations.of(context)!;
    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        Text(tab.label(text), style: Theme.of(context).textTheme.headlineSmall),
        const SizedBox(height: 16),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Text(text.comingSoon),
          ),
        ),
      ],
    );
  }
}

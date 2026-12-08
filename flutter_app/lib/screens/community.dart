// Chats-Tab: Messenger wie Instagram-DMs (messenger.dart), darunter Leute, die gerade eine Crew suchen.
import 'package:flutter/material.dart';

import '../data.dart';
import '../messenger.dart';
import '../social.dart';
import '../strings.dart';
import '../theme.dart';
import '../widgets.dart';
import 'event_detail.dart';
import 'person.dart';

class CommunityScreen extends StatelessWidget {
  const CommunityScreen({super.key});
  @override
  Widget build(BuildContext context) => const MessengerHome(footer: _CrewLink());
}

/// Kleine Zeile unter der Chatliste: Crew-Suche als eigene Seite, damit der Start übersichtlich bleibt.
class _CrewLink extends StatelessWidget {
  const _CrewLink();
  @override
  Widget build(BuildContext context) => InkWell(
        onTap: () => Navigator.of(context).push(MaterialPageRoute(
            builder: (_) => Scaffold(
                  appBar: AppBar(title: Text(t('crew_feed').toUpperCase(), style: display(20))),
                  body: ListView(padding: const EdgeInsets.fromLTRB(18, 0, 18, 40), children: const [_CrewFeed()]),
                ))),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 2),
          decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
          child: Row(children: [
            Expanded(child: Text(t('crew_feed'), style: body(15, weight: FontWeight.w700))),
            const Icon(Icons.chevron_right, color: C.muted),
          ]),
        ),
      );
}

/// Crew-Suche aus allen kommenden Events (crew_posts).
class _CrewFeed extends StatefulWidget {
  const _CrewFeed();
  @override
  State<_CrewFeed> createState() => _CrewFeedState();
}

class _CrewFeedState extends State<_CrewFeed> {
  List<Map<String, dynamic>>? _feed;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    if (store.user == null) return;
    try {
      final r = await sb
          .from('crew_posts')
          .select('id,author,body,created_at,event_id,profiles(handle,display_name,avatar_url,city,verified)')
          .order('created_at', ascending: false)
          .limit(80);
      if (!mounted) return;
      final upcoming = {for (final e in store.visibleEvents) e.id};
      setState(() => _feed = List<Map<String, dynamic>>.from(r).where((p) => upcoming.contains(p['event_id'])).take(40).toList());
    } catch (e) {
      debugPrint('crew feed failed: $e');
      if (mounted) setState(() => _feed = []);
    }
  }

  @override
  Widget build(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        const SizedBox(height: 8),
        if (_feed != null && _feed!.isEmpty) EmptyBox(t('crew_feed_empty')),
        for (final p in _feed ?? const <Map<String, dynamic>>[]) _FeedTile(p),
      ]);
}

class _FeedTile extends StatelessWidget {
  final Map<String, dynamic> p;
  const _FeedTile(this.p);
  @override
  Widget build(BuildContext context) {
    final e = store.events.where((x) => x.id == p['event_id']).firstOrNull;
    final v = e == null ? null : store.venues[e.venueId];
    final prof = p['profiles'] as Map<String, dynamic>?;
    final mine = p['author'] == myId;
    final name = mine ? t('you') : personName(prof);
    return InkWell(
      onTap: e == null ? null : () => Navigator.of(context).push(MaterialPageRoute(builder: (_) => EventDetail(e))),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 12),
        decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          InkWell(onTap: () => openPerson(context, p['author'] as String), child: Avatar(name, size: 38, url: prof?['avatar_url'] as String?)),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              if (e != null)
                Text('${fmtDow(e.start)} ${e.start.day}.${e.start.month}. · ${e.title}${v != null ? ' · ${v.city}' : ''}'
                        .toUpperCase(),
                    maxLines: 1, overflow: TextOverflow.ellipsis, style: mono(10, color: C.accent)),
              const SizedBox(height: 4),
              Text(name, style: body(15, weight: FontWeight.w700)),
              const SizedBox(height: 3),
              Text(p['body'] as String? ?? '', style: body(14.5)),
              if (!mine) ...[
                const SizedBox(height: 8),
                RsButton(t('write_dm'), small: true, icon: Icons.chat_bubble_outline,
                    onTap: () => openChat(context, p['author'] as String, personName(prof))),
              ],
            ]),
          ),
        ]),
      ),
    );
  }
}

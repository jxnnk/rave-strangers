// Community building blocks: crew finder, rides, 1:1 chat. Same tables and rules as the web app.
import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:share_plus/share_plus.dart';

import 'data.dart';
import 'messenger.dart';
import 'report.dart';
import 'screens/person.dart';
import 'strings.dart';
import 'theme.dart';
import 'widgets.dart';

String? get myId => store.user?.id;

String personName(Map<String, dynamic>? p) => ((p?['display_name'] as String?)?.trim().isNotEmpty ?? false)
    ? p!['display_name'] as String
    : '@${p?['handle'] ?? '?'}';

void showErr(BuildContext context) => toast(context, t('err'));

/// Invite friends: native share sheet (WhatsApp, Instagram DM, …) with a link that opens the event.
void shareEvent(Ev e) {
  final v = store.venues[e.venueId];
  final n = store.counts[e.id] ?? 0;
  final link = '$webUrl?ref=app#event-${e.id}';
  final lines = [
    t('share_msg'),
    e.title,
    '${fmtLong(e.start)} · ${e.timeLabel}${v != null ? ' · ${v.name}' : ''}',
    if (n > 1) t('share_going', {'n': n}),
    link,
  ];
  Share.share(lines.join('\n'));
}

/// Opens (or creates) the 1:1 chat with another person.
Future<void> openChat(BuildContext context, String otherId, String name) async {
  if (store.user == null) {
    askLogin(context);
    return;
  }
  if (otherId == myId) return;
  try {
    final cid = await sb.rpc('start_chat', params: {'other': otherId});
    if (!context.mounted) return;
    Navigator.of(context).push(MaterialPageRoute(
        builder: (_) => ChatScreen(conversationId: (cid as num).toInt(), otherId: otherId, otherName: name)));
  } catch (e) {
    debugPrint('start_chat failed: $e');
    if (!context.mounted) return;
    if ('$e'.contains('dm_closed')) {
      toast(context, t('dm_closed'));
    } else {
      showErr(context);
    }
  }
}

// ---------------------------------------------------------------- Crew finder

class CrewSection extends StatefulWidget {
  final Ev e;
  const CrewSection(this.e, {super.key});
  @override
  State<CrewSection> createState() => _CrewSectionState();
}

class _CrewSectionState extends State<CrewSection> {
  List<Map<String, dynamic>>? _posts;
  final _ctrl = TextEditingController();
  bool _busy = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    if (store.user == null) return;
    try {
      final r = await sb
          .from('crew_posts')
          .select('id,author,body,created_at,profiles(handle,display_name,avatar_url,city,verified)')
          .eq('event_id', widget.e.id)
          .order('created_at', ascending: false)
          .limit(60);
      if (!mounted) return;
      setState(() => _posts = List<Map<String, dynamic>>.from(r));
      final mine = _posts!.where((p) => p['author'] == myId).firstOrNull;
      if (mine != null && _ctrl.text.isEmpty) _ctrl.text = mine['body'] as String? ?? '';
    } catch (e) {
      debugPrint('crew load failed: $e');
      if (mounted) setState(() => _posts = []);
    }
  }

  Future<void> _post() async {
    final body = _ctrl.text.trim();
    if (body.isEmpty || _busy) return;
    setState(() => _busy = true);
    try {
      await sb.from('crew_posts').upsert(
        {'event_id': widget.e.id, 'author': myId, 'body': body.length > 280 ? body.substring(0, 280) : body},
        onConflict: 'event_id,author',
      );
      HapticFeedback.lightImpact();
      store.crewN[widget.e.id] = (_posts?.where((p) => p['author'] != myId).length ?? 0) + 1;
      await _load();
    } catch (e) {
      debugPrint('crew post failed: $e');
      if (mounted) showErr(context);
    }
    if (mounted) setState(() => _busy = false);
  }

  Future<void> _delete(int id) async {
    try {
      await sb.from('crew_posts').delete().eq('id', id);
      _ctrl.clear();
      await _load();
    } catch (_) {
      if (mounted) showErr(context);
    }
  }

  @override
  Widget build(BuildContext context) {
    final e = widget.e;
    final n = store.crewN[e.id] ?? 0;
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text(t('crew_sub'), style: body(14.5, color: C.muted)),
      const SizedBox(height: 12),
      Wrap(spacing: 8, runSpacing: 8, children: [
        RsButton(t('crew_group_join'),
            primary: true, icon: Icons.groups_outlined, onTap: () => openEventGroup(context, e)),
        RsButton(t('share_wa'), icon: Icons.ios_share, onTap: () => shareEvent(e)),
        RsButton(t('send_to_chat'), icon: Icons.send_outlined, onTap: () => sendEventToChat(context, e)),
      ]),
      const SizedBox(height: 16),
      if (store.user == null) ...[
        if (n > 0) Text(t('crew_n', {'n': n}).toUpperCase(), style: mono(11.5, color: C.accent)),
        const SizedBox(height: 8),
        EmptyBox(t('crew_login')),
        const SizedBox(height: 10),
        RsButton(t('login'), primary: true, onTap: () {
          Navigator.of(context).popUntil((r) => r.isFirst);
          tabIndex.value = 4;
        }),
      ] else ...[
        TextField(
          controller: _ctrl,
          maxLength: 280,
          minLines: 2,
          maxLines: 4,
          style: body(15),
          cursorColor: C.accent,
          decoration: InputDecoration(hintText: t('crew_ph'), counterText: ''),
        ),
        const SizedBox(height: 8),
        RsButton(
          _busy ? '…' : ((_posts ?? []).any((p) => p['author'] == myId) ? t('crew_update') : t('crew_post')),
          primary: true,
          onTap: _busy ? null : _post,
        ),
        const SizedBox(height: 14),
        if (_posts == null)
          const Padding(padding: EdgeInsets.all(16), child: Center(child: CircularProgressIndicator())),
        if (_posts != null && _posts!.isEmpty) EmptyBox(t('crew_empty')),
        for (final p in _posts ?? const <Map<String, dynamic>>[]) _CrewTile(p, onDelete: () => _delete(p['id'] as int)),
      ],
    ]);
  }
}

class _CrewTile extends StatelessWidget {
  final Map<String, dynamic> p;
  final VoidCallback onDelete;
  const _CrewTile(this.p, {required this.onDelete});
  @override
  Widget build(BuildContext context) {
    final prof = p['profiles'] as Map<String, dynamic>?;
    final mine = p['author'] == myId;
    final name = mine ? t('you') : personName(prof);
    final city = prof?['city'] as String?;
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 12),
      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
      child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        InkWell(
            onTap: () => openPerson(context, p['author'] as String),
            child: Avatar(name, size: 38, url: prof?['avatar_url'] as String?)),
        const SizedBox(width: 12),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            InkWell(
              onTap: () => openPerson(context, p['author'] as String),
              child: Text('$name${prof?['verified'] == true ? ' ✓' : ''}', style: body(15, weight: FontWeight.w700)),
            ),
            Text('${city != null && city.isNotEmpty ? '$city · ' : ''}${ago(p['created_at'] as String?)}'.toUpperCase(),
                style: mono(10)),
            const SizedBox(height: 6),
            Text(p['body'] as String? ?? '', style: body(15)),
            const SizedBox(height: 8),
            mine
                ? RsButton(t('delete'), small: true, onTap: onDelete)
                : Wrap(spacing: 8, runSpacing: 8, children: [
                    RsButton(t('write_dm'),
                        small: true,
                        icon: Icons.chat_bubble_outline,
                        onTap: () => openChat(context, p['author'] as String, personName(prof))),
                    RsButton(t('report'),
                        small: true,
                        icon: Icons.flag_outlined,
                        onTap: () => reportContent(context,
                            kind: 'crew_post',
                            targetUser: p['author'] as String?,
                            refId: (p['id'] as num?)?.toInt(),
                            snippet: p['body'] as String?)),
                  ]),
          ]),
        ),
      ]),
    );
  }
}

// ---------------------------------------------------------------- Rides

class RidesSection extends StatefulWidget {
  final Ev e;
  const RidesSection(this.e, {super.key});
  @override
  State<RidesSection> createState() => _RidesSectionState();
}

class _RidesSectionState extends State<RidesSection> {
  List<Map<String, dynamic>>? _rides;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    if (store.user == null) return;
    try {
      final r = await sb
          .from('rides')
          .select('id,driver,from_city,departs_at,seats,note,profiles(handle,display_name,avatar_url,verified)')
          .eq('event_id', widget.e.id)
          .order('departs_at', ascending: true)
          .limit(50);
      if (mounted) setState(() => _rides = List<Map<String, dynamic>>.from(r));
    } catch (e) {
      debugPrint('rides load failed: $e');
      if (mounted) setState(() => _rides = []);
    }
  }

  Future<void> _offer() async {
    final ok = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      backgroundColor: C.surface,
      shape: const RoundedRectangleBorder(),
      builder: (_) => _RideForm(widget.e),
    );
    if (ok == true) _load();
  }

  Future<void> _delete(int id) async {
    try {
      await sb.from('rides').delete().eq('id', id);
      _load();
    } catch (_) {
      if (mounted) showErr(context);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (store.user == null) {
      final n = store.ridesN[widget.e.id] ?? 0;
      return n > 0 ? Text(t('rides_n', {'n': n}).toUpperCase(), style: mono(11.5)) : EmptyBox(t('crew_login'));
    }
    final rides = _rides;
    final iDrive = (rides ?? []).any((r) => r['driver'] == myId);
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      if (rides == null) const Padding(padding: EdgeInsets.all(16), child: Center(child: CircularProgressIndicator())),
      if (rides != null && rides.isEmpty) EmptyBox(t('ride_empty')),
      for (final r in rides ?? const <Map<String, dynamic>>[])
        Container(
          padding: const EdgeInsets.symmetric(vertical: 12),
          decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            const Icon(Icons.directions_car_outlined, color: C.muted, size: 22),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('${r['from_city']} → ${store.venues[widget.e.venueId]?.city ?? ''}',
                    style: body(15.5, weight: FontWeight.w700)),
                Text(
                    '${_when(r['departs_at'] as String?)} · ${t('ride_seats_n', {'n': r['seats']})} · '
                            '${r['driver'] == myId ? t('you') : personName(r['profiles'] as Map<String, dynamic>?)}'
                        .toUpperCase(),
                    style: mono(10.5)),
                if ((r['note'] as String?)?.isNotEmpty ?? false) ...[
                  const SizedBox(height: 4),
                  Text(r['note'] as String, style: body(14.5)),
                ],
                const SizedBox(height: 8),
                r['driver'] == myId
                    ? RsButton(t('delete'), small: true, onTap: () => _delete(r['id'] as int))
                    : RsButton(t('ride_ask'),
                        small: true,
                        icon: Icons.chat_bubble_outline,
                        onTap: () => openChat(
                            context, r['driver'] as String, personName(r['profiles'] as Map<String, dynamic>?))),
              ]),
            ),
          ]),
        ),
      if (!iDrive) ...[
        const SizedBox(height: 12),
        RsButton('+ ${t('ride_offer')}', onTap: _offer),
      ],
    ]);
  }

  String _when(String? iso) {
    if (iso == null) return '';
    final b = berlin(DateTime.parse(iso));
    return '${fmtDow(b)} ${b.day}.${b.month}. ${fmtTime(b)}';
  }
}

class _RideForm extends StatefulWidget {
  final Ev e;
  const _RideForm(this.e);
  @override
  State<_RideForm> createState() => _RideFormState();
}

class _RideFormState extends State<_RideForm> {
  final _from = TextEditingController(text: (store.profile?['city'] as String?) ?? '');
  final _note = TextEditingController();
  DateTime? _when; // Berlin wall-clock time
  int _seats = 3;
  bool _busy = false;

  @override
  void dispose() {
    _from.dispose();
    _note.dispose();
    super.dispose();
  }

  Future<void> _pick() async {
    final start = widget.e.start;
    final today = berlinToday();
    final first = DateTime(today.year, today.month, today.day);
    var init = DateTime(start.year, start.month, start.day);
    if (init.isBefore(first)) init = first;
    final d = await showDatePicker(
      context: context,
      initialDate: init,
      firstDate: first,
      lastDate: init.add(const Duration(days: 1)),
    );
    if (d == null || !mounted) return;
    final tm = await showTimePicker(context: context, initialTime: TimeOfDay(hour: (start.hour + 22) % 24, minute: 0));
    if (tm == null) return;
    setState(() => _when = DateTime(d.year, d.month, d.day, tm.hour, tm.minute));
  }

  Future<void> _save() async {
    final from = _from.text.trim();
    if (from.isEmpty || _when == null) {
      toast(context, t('fill_all'));
      return;
    }
    setState(() => _busy = true);
    try {
      await sb.from('rides').insert({
        'event_id': widget.e.id,
        'driver': myId,
        'from_city': from.length > 60 ? from.substring(0, 60) : from,
        'departs_at': berlinToUtc(_when!).toIso8601String(),
        'seats': _seats,
        'note': _note.text.trim().isEmpty ? null : _note.text.trim(),
      });
      if (mounted) Navigator.of(context).pop(true);
    } catch (e) {
      debugPrint('ride insert failed: $e');
      if (mounted) {
        setState(() => _busy = false);
        showErr(context);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.fromLTRB(18, 18, 18, 18 + MediaQuery.of(context).viewInsets.bottom),
      child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(t('ride_offer').toUpperCase(), style: display(22)),
        const SizedBox(height: 16),
        Text(t('ride_from').toUpperCase(), style: mono(10.5)),
        TextField(
            controller: _from, maxLength: 60, style: body(15.5), decoration: const InputDecoration(counterText: '')),
        const SizedBox(height: 12),
        Text(t('ride_when').toUpperCase(), style: mono(10.5)),
        const SizedBox(height: 6),
        RsButton(
          _when == null ? t('ride_pick') : '${fmtDow(_when!)} ${_when!.day}.${_when!.month}. ${fmtTime(_when!)}',
          icon: Icons.schedule,
          onTap: _pick,
        ),
        const SizedBox(height: 12),
        Text(t('ride_seats').toUpperCase(), style: mono(10.5)),
        Wrap(spacing: 6, children: [
          for (var i = 1; i <= 6; i++)
            ChoiceChip(
              label: Text('$i'),
              selected: _seats == i,
              onSelected: (_) => setState(() => _seats = i),
              selectedColor: C.accent,
            ),
        ]),
        const SizedBox(height: 12),
        Text(t('ride_note').toUpperCase(), style: mono(10.5)),
        TextField(
            controller: _note, maxLength: 200, style: body(15.5), decoration: const InputDecoration(counterText: '')),
        const SizedBox(height: 16),
        RsButton(_busy ? '…' : t('ride_offer'), primary: true, onTap: _busy ? null : _save),
      ]),
    );
  }
}

/// Sticker und GIFs stehen als Kürzel im Text (wie im Web): [[sticker:<key>]], [[gif:<GIPHY-ID>]].
const stickerKeys = ['bin_da', 'wo', 'bar', 'floor', 'after', 'wasser', 'akku', 'raus', 'garderobe', 'bahn', 'home', 'bass'];
final _stkRe = RegExp(r'^\[\[sticker:([a-z_]+)\]\]$');
final _gifRe = RegExp(r'^\[\[gif:([A-Za-z0-9]{4,40})\]\]$');
final _emoRe = RegExp(r'^(\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200d|\ufe0f|\s)+$', unicode: true);
bool _emojiOnly(String s) => s.isNotEmpty && s.length <= 16 && _emoRe.hasMatch(s) && !RegExp(r'^[0-9#*\s]+$').hasMatch(s);

/// Ohne Blase anzeigen: Sticker, GIF, nur Emojis.
bool msgIsBare(String text) {
  final s = text.trim();
  final sk = _stkRe.firstMatch(s);
  return (sk != null && stickerKeys.contains(sk.group(1))) || _gifRe.hasMatch(s) || _emojiOnly(s);
}

/// Vorschau in der Chatliste.
String msgPreview(String text) {
  final s = text.trim();
  if (s.startsWith('[[event:')) return t('event_msg');
  if (_gifRe.hasMatch(s)) return t('gif_prev');
  final sk = _stkRe.firstMatch(s);
  if (sk != null && stickerKeys.contains(sk.group(1))) return t('stk_${sk.group(1)}');
  return text;
}

class StickerChip extends StatelessWidget {
  final String k;
  final double size;
  const StickerChip(this.k, {super.key, this.size = 26});
  @override
  Widget build(BuildContext context) {
    final i = math.max(0, stickerKeys.indexOf(k));
    final v = i % 4;
    const bgs = [C.accent, C.text, C.bg, C.surface2];
    const fgs = [C.ink, C.bg, C.text, C.accent];
    final border = v == 2 ? Border.all(color: C.accent, width: 2) : (v == 3 ? Border.all(color: C.text, width: 2) : null);
    return Transform.rotate(
      angle: ((i % 3) - 1) * 3 * math.pi / 180,
      child: Container(
        margin: const EdgeInsets.all(6),
        padding: EdgeInsets.fromLTRB(size * 0.55, size * 0.38, size * 0.55, size * 0.3),
        decoration: BoxDecoration(
          color: bgs[v],
          border: border,
          boxShadow: const [BoxShadow(color: Color(0x73000000), offset: Offset(4, 4))],
        ),
        child: Text(t('stk_$k').toUpperCase(), style: display(size, color: fgs[v])),
      ),
    );
  }
}

/// GIF lädt erst nach Antippen (geht an GIPHY, USA). Gilt danach für die ganze Sitzung.
bool gifConsent = false;

class _GifMsg extends StatefulWidget {
  final String id;
  const _GifMsg(this.id);
  @override
  State<_GifMsg> createState() => _GifMsgState();
}

class _GifMsgState extends State<_GifMsg> {
  @override
  Widget build(BuildContext context) {
    final w = math.min(240.0, MediaQuery.of(context).size.width * 0.6);
    if (!gifConsent) {
      return InkWell(
        onTap: () => setState(() => gifConsent = true),
        child: Container(
          width: w,
          height: 120,
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(color: C.surface, border: Border.all(color: C.line2)),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisAlignment: MainAxisAlignment.center, children: [
            Text('GIF', style: display(28, color: C.accent)),
            Text(t('gif_tap'), style: body(14, weight: FontWeight.w600)),
            Text(t('gif_tap_sub'), style: body(12, color: C.muted)),
          ]),
        ),
      );
    }
    return Image.network(
      'https://i.giphy.com/media/${widget.id}/200w.webp',
      width: w,
      fit: BoxFit.cover,
      errorBuilder: (_, __, ___) => SizedBox(width: w, height: 80, child: Center(child: Text('GIF', style: body(13, color: C.muted)))),
    );
  }
}

/// Message text; "[[event:123]]" becomes an event card with a ticket button.
class MsgBody extends StatelessWidget {
  final String text;
  final bool me;
  final void Function(int) onEvent;
  const MsgBody(this.text, {super.key, required this.me, required this.onEvent});
  static final _re = RegExp(r'^\[\[event:(\d+)\]\]$');
  @override
  Widget build(BuildContext context) {
    final s = text.trim();
    final sk = _stkRe.firstMatch(s);
    if (sk != null && stickerKeys.contains(sk.group(1))) return StickerChip(sk.group(1)!);
    final g = _gifRe.firstMatch(s);
    if (g != null) return _GifMsg(g.group(1)!);
    if (_emojiOnly(s)) return Text(s, style: const TextStyle(fontSize: 44, height: 1.1));
    final m = _re.firstMatch(s);
    final e = m == null ? null : store.events.where((x) => x.id == int.parse(m.group(1)!)).firstOrNull;
    if (e == null) {
      return m != null
          ? Text(t('event_gone'), style: body(15.5, color: me ? Colors.white : C.text))
          : LinkText(text, style: body(15.5, color: me ? Colors.white : C.text));
    }
    final v = store.venues[e.venueId];
    final fg = me ? Colors.white : C.text;
    return InkWell(
      onTap: () => onEvent(e.id),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('${fmtDow(e.start)} ${e.start.day}.${e.start.month}. · ${e.timeLabel}',
            style: body(12.5, color: fg, weight: FontWeight.w700)),
        const SizedBox(height: 2),
        Text(e.title.toUpperCase(), style: display(19, color: fg)),
        if (v != null) Text(v.name, style: body(13.5, color: fg)),
        const SizedBox(height: 8),
        Row(mainAxisSize: MainAxisSize.min, children: [
          if (e.ticketUrl != null) RsButton('${t('get_tix')} ↗', small: true, onTap: () => openUrl(e.ticketUrl!)),
          if (e.ticketUrl != null) const SizedBox(width: 6),
          RsButton(t('open'), small: true, onTap: () => onEvent(e.id)),
        ]),
      ]),
    );
  }
}

/// Bottom sheet: send an event into one of your chats.
Future<void> sendEventToChat(BuildContext context, Ev e) async {
  if (store.user == null) {
    askLogin(context);
    return;
  }
  List<Map<String, dynamic>> chats = [];
  try {
    chats = (await fetchInbox()).where((c) => c['is_request'] != true).toList();
  } catch (_) {}
  if (!context.mounted) return;
  if (chats.isEmpty) {
    toast(context, t('no_chats'));
    return;
  }
  final pick = await showModalBottomSheet<Map<String, dynamic>>(
    context: context,
    backgroundColor: C.surface,
    shape: const RoundedRectangleBorder(),
    builder: (c) => SafeArea(
      child: ListView(shrinkWrap: true, padding: const EdgeInsets.all(18), children: [
        Text(t('send_to_chat').toUpperCase(), style: display(20)),
        const SizedBox(height: 10),
        for (final ch in chats)
          ListTile(
            contentPadding: EdgeInsets.zero,
            leading: Icon(ch['is_group'] == true ? Icons.groups_outlined : Icons.person_outline, color: C.muted),
            title: Text(chatTitle(ch), style: body(15.5)),
            onTap: () => Navigator.pop(c, ch),
          ),
      ]),
    ),
  );
  if (pick == null) return;
  try {
    await sb.from('messages').insert({
      'conversation_id': (pick['conversation_id'] as num).toInt(),
      'sender': myId,
      'body': '[[event:${e.id}]]',
    });
    if (context.mounted) toast(context, t('sent_ok'));
  } catch (_) {
    if (context.mounted) showErr(context);
  }
}

String chatTitle(Map<String, dynamic> c) {
  if (c['is_group'] == true) return (c['title'] as String?) ?? t('crew_group');
  final n = c['other_name'] as String?;
  return (n != null && n.isNotEmpty) ? n : '@${c['other_handle']}';
}

/// Join the crew group chat of an event and open it.
Future<void> openEventGroup(BuildContext context, Ev e) async {
  if (store.user == null) {
    askLogin(context);
    return;
  }
  try {
    final cid = await sb.rpc('join_event_chat', params: {'p_event': e.id});
    if (!context.mounted) return;
    Navigator.of(context).push(MaterialPageRoute(
        builder: (_) => ChatScreen(
            conversationId: (cid as num).toInt(), otherId: null, otherName: e.title, isGroup: true, eventId: e.id)));
  } catch (_) {
    if (context.mounted) showErr(context);
  }
}

/// Personal invite link: whoever signs up through it lands in a chat with you.
String inviteLink() => '$webUrl?ref=i-${store.profile?['handle'] ?? ''}';

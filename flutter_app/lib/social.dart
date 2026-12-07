// Community building blocks: crew finder, rides, 1:1 chat. Same tables and rules as the web app.
import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:share_plus/share_plus.dart';

import 'data.dart';
import 'report.dart';
import 'screens/event_detail.dart';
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

// ---------------------------------------------------------------- Chat

class ChatScreen extends StatefulWidget {
  final int conversationId;
  final String? otherId; // null in a group
  final String otherName; // person or group title
  final bool isGroup;
  final int? eventId;
  const ChatScreen(
      {super.key,
      required this.conversationId,
      required this.otherId,
      required this.otherName,
      this.isGroup = false,
      this.eventId});
  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  List<Map<String, dynamic>> _msgs = [];
  List<Map<String, dynamic>> _mem = []; // members with last_read_at (for "Seen")
  Map<int, List<Map<String, dynamic>>> _reac = {}; // emoji reactions (DB 033)
  final _ctrl = TextEditingController();
  final _scroll = ScrollController();
  Timer? _poll;
  bool _sending = false;
  bool _loaded = false;
  String _sig = '';
  static const _emojis = ['❤️', '🔥', '😂', '😮', '🙌', '👍'];

  @override
  void initState() {
    super.initState();
    _ctrl.addListener(() => setState(() {})); // switch heart <-> send button
    _load();
    _poll = Timer.periodic(const Duration(seconds: 4), (_) => _load());
  }

  @override
  void dispose() {
    _poll?.cancel();
    _ctrl.dispose();
    _scroll.dispose();
    store.loadInbox();
    super.dispose();
  }

  void _toEnd() => WidgetsBinding.instance.addPostFrameCallback((_) {
        if (_scroll.hasClients) _scroll.jumpTo(_scroll.position.maxScrollExtent);
      });

  Future<void> _load() async {
    try {
      final r = await sb
          .from('messages')
          .select('id,sender,body,created_at,profiles!messages_sender_fkey(display_name,avatar_url,handle)')
          .eq('conversation_id', widget.conversationId)
          .order('created_at', ascending: false)
          .limit(300);
      final msgs = List<Map<String, dynamic>>.from(r).reversed.toList();
      // members and reactions are optional: the chat still works without them
      List<Map<String, dynamic>> mem = [];
      try {
        mem = List<Map<String, dynamic>>.from(await sb
            .from('conversation_members')
            .select('profile_id,last_read_at,profiles(id,handle,display_name,avatar_url,verified)')
            .eq('conversation_id', widget.conversationId));
      } catch (_) {}
      final reac = <int, List<Map<String, dynamic>>>{};
      final ids = msgs.skip(msgs.length > 150 ? msgs.length - 150 : 0).map((m) => m['id']).toList();
      if (ids.isNotEmpty) {
        try {
          final rr = await sb.from('message_reactions').select('message_id,profile_id,emoji').inFilter('message_id', ids);
          for (final x in rr) {
            (reac[(x['message_id'] as num).toInt()] ??= []).add(Map<String, dynamic>.from(x));
          }
        } catch (_) {}
      }
      if (!mounted) return;
      final sig = '${msgs.length}:${msgs.isEmpty ? 0 : msgs.last['id']}:$reac:${mem.map((m) => '${m['profile_id']}${m['last_read_at']}').join(',')}';
      if (sig == _sig && _loaded) return;
      final grew = msgs.length != _msgs.where((m) => m['tmp'] != true).length;
      final atEnd = !_scroll.hasClients || _scroll.position.maxScrollExtent - _scroll.offset < 120;
      setState(() {
        _msgs = msgs;
        _mem = mem;
        _reac = reac;
        _sig = sig;
        _loaded = true;
      });
      if (grew && atEnd) _toEnd();
      final lastIn = msgs.lastWhere((m) => m['sender'] != myId, orElse: () => {});
      final mine = mem.where((m) => m['profile_id'] == myId).firstOrNull;
      if (grew &&
          (mine == null ||
              lastIn.isEmpty ||
              DateTime.parse(lastIn['created_at'] as String).isAfter(DateTime.parse(mine['last_read_at'] as String)))) {
        sb
            .from('conversation_members')
            .update({'last_read_at': DateTime.now().toUtc().toIso8601String()})
            .eq('conversation_id', widget.conversationId)
            .eq('profile_id', myId!)
            .then((_) {}, onError: (_) {});
      }
    } catch (e) {
      debugPrint('messages failed: $e');
      if (mounted && !_loaded) setState(() => _loaded = true);
    }
  }

  /// Sticker-Fach (wie im Web): Antippen schickt den Sticker sofort.
  void _stickers() {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: C.surface,
      shape: const RoundedRectangleBorder(),
      builder: (ctx) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(12, 14, 12, 12),
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(t('stk_t').toUpperCase(), style: display(18)),
            const SizedBox(height: 10),
            Wrap(
              spacing: 4,
              runSpacing: 4,
              alignment: WrapAlignment.center,
              children: [
                for (final k in stickerKeys)
                  InkWell(
                    onTap: () {
                      Navigator.pop(ctx);
                      _send('[[sticker:$k]]');
                    },
                    child: Padding(padding: const EdgeInsets.all(4), child: StickerChip(k, size: 17)),
                  ),
              ],
            ),
          ]),
        ),
      ),
    );
  }

  Future<void> _send([String? text]) async {
    final b = (text ?? _ctrl.text).trim();
    if (b.isEmpty || _sending) return;
    if (text == null) _ctrl.clear();
    setState(() {
      _sending = true;
      // show it right away (like Instagram), the real row replaces it after the reload
      _msgs = [
        ..._msgs,
        {'id': -1, 'tmp': true, 'sender': myId, 'body': b, 'created_at': DateTime.now().toUtc().toIso8601String()}
      ];
    });
    _toEnd();
    try {
      await sb.from('messages').insert({
        'conversation_id': widget.conversationId,
        'sender': myId,
        'body': b.length > 2000 ? b.substring(0, 2000) : b,
      });
      HapticFeedback.selectionClick();
      _sig = '';
      await _load();
      _toEnd();
    } catch (e) {
      debugPrint('send failed: $e');
      if (mounted) {
        setState(() => _msgs = _msgs.where((m) => m['tmp'] != true).toList());
        if (text == null) _ctrl.text = b;
        showErr(context);
      }
    }
    if (mounted) setState(() => _sending = false);
  }

  /// One reaction per person and message, tap the same emoji again to remove it.
  Future<void> _react(int mid, String emoji) async {
    final rs = _reac[mid] ??= [];
    final mine = rs.where((r) => r['profile_id'] == myId).firstOrNull;
    final q = sb.from('message_reactions');
    try {
      if (mine != null && mine['emoji'] == emoji) {
        setState(() => rs.remove(mine));
        await q.delete().eq('message_id', mid).eq('profile_id', myId!);
      } else if (mine != null) {
        setState(() => mine['emoji'] = emoji);
        await q.update({'emoji': emoji}).eq('message_id', mid).eq('profile_id', myId!);
      } else {
        setState(() => rs.add({'message_id': mid, 'profile_id': myId, 'emoji': emoji}));
        await q.insert({'message_id': mid, 'profile_id': myId, 'emoji': emoji});
      }
      HapticFeedback.lightImpact();
    } catch (_) {
      if (mounted) showErr(context);
    }
    _sig = '';
    _load();
  }

  Future<void> _msgMenu(Map<String, dynamic> m) async {
    final me = m['sender'] == myId;
    final mid = (m['id'] as num).toInt();
    final pick = await showModalBottomSheet<String>(
      context: context,
      backgroundColor: C.surface,
      shape: const RoundedRectangleBorder(),
      builder: (c) => SafeArea(
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(12, 14, 12, 6),
            child: Row(mainAxisAlignment: MainAxisAlignment.spaceEvenly, children: [
              for (final e in _emojis)
                InkWell(
                  onTap: () => Navigator.pop(c, e),
                  child: Padding(padding: const EdgeInsets.all(8), child: Text(e, style: const TextStyle(fontSize: 28))),
                ),
            ]),
          ),
          ListTile(
            leading: const Icon(Icons.copy, color: C.muted),
            title: Text(appLang == 'de' ? 'Kopieren' : 'Copy', style: body(15)),
            onTap: () => Navigator.pop(c, 'copy'),
          ),
          if (!me)
            ListTile(
              leading: const Icon(Icons.flag_outlined, color: C.accent),
              title: Text(t('report_msg'), style: body(15)),
              onTap: () => Navigator.pop(c, 'report'),
            ),
        ]),
      ),
    );
    if (pick == null || !mounted) return;
    if (pick == 'copy') {
      Clipboard.setData(ClipboardData(text: m['body'] as String? ?? ''));
    } else if (pick == 'report') {
      await reportContent(context,
          kind: 'message', targetUser: m['sender'] as String?, refId: mid, snippet: m['body'] as String?);
    } else {
      _react(mid, pick);
    }
  }

  void _openEvent(int id) {
    final e = store.events.where((x) => x.id == id).firstOrNull;
    if (e != null) Navigator.of(context).push(MaterialPageRoute(builder: (_) => EventDetail(e)));
  }

  Future<void> _leave() async {
    try {
      await sb.rpc('leave_chat', params: {'p_conv': widget.conversationId});
      if (mounted) Navigator.of(context).pop();
    } catch (_) {
      if (mounted) showErr(context);
    }
  }

  Future<void> _block() async {
    if (widget.otherId == null) return;
    final yes = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        backgroundColor: C.surface,
        content: Text(t('block_q'), style: body(15)),
        actions: [
          TextButton(onPressed: () => Navigator.pop(c, false), child: Text(t('cancel'))),
          TextButton(
              onPressed: () => Navigator.pop(c, true),
              child: Text(t('block'), style: const TextStyle(color: C.accent))),
        ],
      ),
    );
    if (yes != true) return;
    try {
      await sb.from('blocks').insert({'blocker': myId, 'blocked': widget.otherId});
      if (!mounted) return;
      toast(context, t('blocked'));
      Navigator.of(context).pop();
    } catch (_) {
      if (mounted) showErr(context);
    }
  }

  Map<String, dynamic>? get _other =>
      widget.isGroup ? null : _mem.where((m) => m['profile_id'] != myId).map((m) => m['profiles'] as Map<String, dynamic>?).firstOrNull;

  String _sep(String iso) {
    final b = berlin(DateTime.parse(iso));
    final d = dayKey(b), today = berlinToday();
    final day = d == today
        ? t('chat_today')
        : d == today.subtract(const Duration(days: 1))
            ? t('chat_yday')
            : '${fmtDow(b)}, ${b.day}. ${fmtMon(b)}';
    return '$day ${fmtTime(b)}';
  }

  Widget _intro() {
    final o = _other;
    final url = o?['avatar_url'] as String? ?? (widget.otherId != null ? store.avatars[widget.otherId] : null);
    final handle = o?['handle'] as String?;
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 26, 16, 18),
      margin: const EdgeInsets.only(bottom: 8),
      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
      child: Column(children: [
        Avatar(widget.otherName, size: 76, url: widget.isGroup ? null : url),
        const SizedBox(height: 10),
        Text(widget.otherName, textAlign: TextAlign.center, style: body(19, weight: FontWeight.w700)),
        const SizedBox(height: 2),
        Text(widget.isGroup ? t('members_n', {'n': _mem.isEmpty ? 1 : _mem.length}) : (handle != null ? '@$handle' : ''),
            style: body(14, color: C.muted)),
        const SizedBox(height: 10),
        if (!widget.isGroup && widget.otherId != null)
          RsButton(t('chat_profile'), small: true, onTap: () => openPerson(context, widget.otherId!)),
        if (widget.eventId != null) RsButton(t('open'), small: true, onTap: () => _openEvent(widget.eventId!)),
        const SizedBox(height: 10),
        Text(t('chat_safety'), textAlign: TextAlign.center, style: body(12.5, color: C.muted)),
      ]),
    );
  }

  Widget _reacts(int mid, bool me) {
    final rs = _reac[mid];
    if (rs == null || rs.isEmpty) return const SizedBox.shrink();
    final counts = <String, int>{};
    for (final r in rs) {
      counts[r['emoji'] as String] = (counts[r['emoji'] as String] ?? 0) + 1;
    }
    final mine = rs.where((r) => r['profile_id'] == myId).firstOrNull?['emoji'];
    return Padding(
      padding: const EdgeInsets.only(top: 3),
      child: Wrap(spacing: 4, children: [
        for (final e in counts.entries)
          InkWell(
            onTap: () => _react(mid, e.key),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
              decoration: BoxDecoration(
                  color: C.bg,
                  borderRadius: BorderRadius.circular(11),
                  border: Border.all(color: mine == e.key ? C.accent : C.line2)),
              child: Text(e.value > 1 ? '${e.key} ${e.value}' : e.key, style: const TextStyle(fontSize: 13)),
            ),
          ),
      ]),
    );
  }

  List<Widget> _bubbles() {
    final out = <Widget>[_intro()];
    final ms = _msgs;
    final others = _mem.where((m) => m['profile_id'] != myId).toList();
    var seenTxt = '';
    if (ms.isNotEmpty && ms.last['sender'] == myId && ms.last['tmp'] != true && others.isNotEmpty) {
      final at = DateTime.parse(ms.last['created_at'] as String);
      final n = others.where((m) => !DateTime.parse(m['last_read_at'] as String).isBefore(at)).length;
      if (n > 0) seenTxt = widget.isGroup ? t('seen_n', {'n': n}) : t('seen');
    }
    final w = MediaQuery.of(context).size.width;
    for (var i = 0; i < ms.length; i++) {
      final m = ms[i];
      final pv = i > 0 ? ms[i - 1] : null, nx = i < ms.length - 1 ? ms[i + 1] : null;
      final tt = DateTime.parse(m['created_at'] as String);
      final gapPrev = pv == null ? 1 << 30 : tt.difference(DateTime.parse(pv['created_at'] as String)).inMinutes;
      final gapNext = nx == null ? 1 << 30 : DateTime.parse(nx['created_at'] as String).difference(tt).inMinutes;
      final sep = gapPrev > 30;
      final first = sep || pv!['sender'] != m['sender'] || gapPrev > 5;
      final lastG = gapNext > 30 || nx!['sender'] != m['sender'] || gapNext > 5;
      final me = m['sender'] == myId;
      final p = m['profiles'] as Map<String, dynamic>?;
      if (sep) {
        out.add(Padding(
          padding: const EdgeInsets.only(top: 18, bottom: 8),
          child: Center(child: Text(_sep(m['created_at'] as String), style: body(12, color: C.muted, weight: FontWeight.w600))),
        ));
      }
      final bubble = GestureDetector(
        onDoubleTap: m['tmp'] == true ? null : () => _react((m['id'] as num).toInt(), '❤️'),
        onLongPress: m['tmp'] == true ? null : () => _msgMenu(m),
        child: Opacity(
          opacity: m['tmp'] == true ? 0.6 : 1,
          child: Container(
            constraints: BoxConstraints(maxWidth: w * 0.72),
            padding: msgIsBare(m['body'] as String? ?? '') ? const EdgeInsets.symmetric(vertical: 2) : const EdgeInsets.symmetric(horizontal: 13, vertical: 9),
            color: msgIsBare(m['body'] as String? ?? '') ? null : (me ? C.accent : C.surface2),
            child: _MsgBody(m['body'] as String? ?? '', me: me, onEvent: _openEvent),
          ),
        ),
      );
      out.add(Padding(
        padding: EdgeInsets.only(top: first ? 10 : 2),
        child: Row(
          mainAxisAlignment: me ? MainAxisAlignment.end : MainAxisAlignment.start,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            if (!me)
              SizedBox(
                width: 36,
                child: lastG
                    ? Align(
                        alignment: Alignment.bottomLeft,
                        child: InkWell(
                          onTap: () => openPerson(context, m['sender'] as String),
                          child: Avatar(personName(p), size: 28, url: p?['avatar_url'] as String?),
                        ),
                      )
                    : null,
              ),
            Flexible(
              child: Column(crossAxisAlignment: me ? CrossAxisAlignment.end : CrossAxisAlignment.start, children: [
                if (widget.isGroup && !me && first)
                  Padding(
                    padding: const EdgeInsets.only(left: 2, bottom: 3),
                    child: Text(personName(p), style: body(12, color: C.muted, weight: FontWeight.w600)),
                  ),
                bubble,
                if (m['tmp'] != true) _reacts((m['id'] as num).toInt(), me),
                if (i == ms.length - 1 && seenTxt.isNotEmpty)
                  Padding(padding: const EdgeInsets.only(top: 3), child: Text(seenTxt, style: body(11.5, color: C.muted))),
              ]),
            ),
          ],
        ),
      ));
    }
    return out;
  }

  @override
  Widget build(BuildContext context) {
    final o = _other;
    final url = o?['avatar_url'] as String? ?? (widget.otherId != null ? store.avatars[widget.otherId] : null);
    final sub = widget.isGroup
        ? t('members_n', {'n': _mem.isEmpty ? 1 : _mem.length})
        : (o?['handle'] != null ? '@${o!['handle']}' : '');
    final typing = _ctrl.text.trim().isNotEmpty;
    return Scaffold(
      appBar: AppBar(
        titleSpacing: 0,
        title: InkWell(
          onTap: widget.eventId != null
              ? () => _openEvent(widget.eventId!)
              : (widget.otherId != null ? () => openPerson(context, widget.otherId!) : null),
          child: Row(children: [
            Avatar(widget.otherName, size: 36, url: widget.isGroup ? null : url),
            const SizedBox(width: 10),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                Text(widget.otherName, maxLines: 1, overflow: TextOverflow.ellipsis, style: body(16, weight: FontWeight.w700)),
                if (sub.isNotEmpty) Text(sub, maxLines: 1, style: body(12.5, color: C.muted)),
              ]),
            ),
          ]),
        ),
        actions: [
          PopupMenuButton<String>(
            color: C.surface,
            icon: const Icon(Icons.more_horiz),
            onSelected: (v) {
              if (v == 'leave') {
                _leave();
              } else if (v == 'block') {
                _block();
              } else {
                reportContent(context,
                    kind: widget.isGroup ? 'group' : 'profile',
                    targetUser: widget.otherId,
                    refId: widget.conversationId,
                    snippet: widget.otherName);
              }
            },
            itemBuilder: (_) => widget.isGroup
                ? [
                    PopupMenuItem(value: 'leave', child: Text(t('leave_group'))),
                    PopupMenuItem(value: 'report', child: Text(t('report_group'))),
                  ]
                : [
                    PopupMenuItem(value: 'block', child: Text(t('block'))),
                    PopupMenuItem(value: 'report', child: Text(t('report'))),
                  ],
          ),
        ],
      ),
      body: Column(children: [
        Expanded(
          child: !_loaded
              ? const Center(child: CircularProgressIndicator())
              : ListView(
                  controller: _scroll,
                  padding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
                  children: _bubbles(),
                ),
        ),
        SafeArea(
          top: false,
          child: Container(
            margin: const EdgeInsets.fromLTRB(12, 6, 12, 10),
            decoration: BoxDecoration(color: C.surface, border: Border.all(color: C.line2)),
            child: Row(children: [
              Padding(
                padding: const EdgeInsets.only(left: 5),
                child: Material(
                  color: C.accent,
                  child: InkWell(
                    onTap: _sending ? null : _stickers,
                    child: SizedBox(
                      width: 40,
                      height: 40,
                      child: Tooltip(message: t('stk_t'), child: const Icon(Icons.sticky_note_2_outlined, color: C.ink, size: 22)),
                    ),
                  ),
                ),
              ),
              Expanded(
                child: TextField(
                  controller: _ctrl,
                  minLines: 1,
                  maxLines: 4,
                  style: body(15.5),
                  cursorColor: C.accent,
                  textCapitalization: TextCapitalization.sentences,
                  textInputAction: TextInputAction.send,
                  onSubmitted: (_) => _send(),
                  decoration: InputDecoration(
                    hintText: t('chat_ph'),
                    border: InputBorder.none,
                    enabledBorder: InputBorder.none,
                    focusedBorder: InputBorder.none,
                    filled: false,
                    contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
                  ),
                ),
              ),
              typing
                  ? TextButton(
                      onPressed: _sending ? null : () => _send(),
                      child: Text(t('send'), style: body(15, color: C.accent, weight: FontWeight.w700)),
                    )
                  : IconButton(
                      tooltip: t('send_heart'),
                      onPressed: _sending ? null : () => _send('❤️'),
                      icon: const Text('❤️', style: TextStyle(fontSize: 22)),
                    ),
            ]),
          ),
        ),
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
class _MsgBody extends StatelessWidget {
  final String text;
  final bool me;
  final void Function(int) onEvent;
  const _MsgBody(this.text, {required this.me, required this.onEvent});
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
      return Text(m != null ? t('event_gone') : text, style: body(15.5, color: me ? C.ink : C.text));
    }
    final v = store.venues[e.venueId];
    final fg = me ? C.ink : C.text;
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
    chats = List<Map<String, dynamic>>.from(await sb.rpc('my_chats2') as List);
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

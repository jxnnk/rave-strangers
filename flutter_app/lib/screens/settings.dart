// Settings like in familiar apps: one list with search on top, each area on its own page.
import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';
import 'package:share_plus/share_plus.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:url_launcher/url_launcher.dart';

import '../avatar_upload.dart';
import '../data.dart';
import '../locate.dart' show locateCity;
import '../messenger.dart' show v36, mt;
import '../strings.dart';
import '../theme.dart';
import '../widgets.dart';
import 'reset.dart';

const appVersion = '0.9.0';
const _mail = 'rave-strangers@mail.de';

/// Areas: key -> title key and icon.
const _secTitle = {
  'profile': 'edit_profile',
  'account': 'set_account',
  'privacy': 'set_privacy',
  'blocked': 'set_blocked',
  'notif': 'notif_t',
  'data': 'set_data',
  'help': 'set_help',
};
const _secIcon = {
  'profile': Icons.person_outline,
  'account': Icons.alternate_email,
  'privacy': Icons.lock_outline,
  'blocked': Icons.block,
  'notif': Icons.notifications_none,
  'data': Icons.download_outlined,
  'help': Icons.help_outline,
};

List<String> _privacyKeys() => ['dm_open', 'going_visible', if (v36 == true) ...['show_activity', 'read_receipts']];
const _notifKeys = ['notify_tickets', 'notify_new', 'notify_reminder'];
String _onN(List<String> keys) => t('set_on_n', {'n': keys.where(store.setting).length, 'm': keys.length});

/// Everything the search can find: (label, area).
List<(String, String)> _index() => [
      for (final k in ['edit_profile', 'set_name', 'set_city', 'set_bio']) (t(k), 'profile'),
      for (final k in ['set_account', 'set_email', 'reset_open', 'language']) (t(k), 'account'),
      for (final k in ['set_privacy', 'set_dm', 'set_going', 'loc_row']) (t(k), 'privacy'),
      if (v36 == true) ...[(mt('set_activity'), 'privacy'), (mt('set_receipts'), 'privacy')],
      (t('set_blocked'), 'blocked'),
      for (final k in ['notif_t', 'set_n_tickets', 'set_n_new', 'set_n_rem']) (t(k), 'notif'),
      for (final k in ['set_data', 'set_export', 'privacy_p', 'terms_p', 'imprint_p', 'del_acct']) (t(k), 'data'),
      for (final k in ['set_help', 'set_contact', 'set_bug']) (t(k), 'help'),
    ];

void _open(BuildContext context, String sec) => Navigator.of(context).push(MaterialPageRoute(
    builder: (_) => sec == 'blocked' ? const _BlockedScreen() : SettingsPage(sec)));

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});
  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  final _q = TextEditingController();

  @override
  void dispose() {
    _q.dispose();
    super.dispose();
  }

  Future<void> _logout() async {
    final yes = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        backgroundColor: C.surface,
        content: Text(t('logout_q'), style: body(15)),
        actions: [
          TextButton(onPressed: () => Navigator.pop(c, false), child: Text(t('cancel'))),
          TextButton(onPressed: () => Navigator.pop(c, true), child: Text(t('logout'))),
        ],
      ),
    );
    if (yes != true) return;
    await sb.auth.signOut();
    if (mounted) Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(t('settings').toUpperCase(), style: mono(13, color: C.text))),
      body: ListenableBuilder(
        listenable: Listenable.merge([store, _q]),
        builder: (context, _) {
          if (store.user == null) return Center(child: Text(t('crew_login'), style: body(15)));
          final q = _q.text.trim().toLowerCase();
          final seen = <String>{};
          final hits = q.isEmpty
              ? const <(String, String)>[]
              : _index().where((x) => x.$1.toLowerCase().contains(q) && seen.add('${x.$1}|${x.$2}')).toList();
          return ListView(
            padding: const EdgeInsets.fromLTRB(18, 8, 18, 48),
            children: [
              TextField(
                controller: _q,
                style: body(15),
                cursorColor: C.accent,
                textInputAction: TextInputAction.search,
                decoration: InputDecoration(
                  hintText: t('set_search'),
                  prefixIcon: const Icon(Icons.search, color: C.muted),
                  suffixIcon: q.isEmpty
                      ? null
                      : IconButton(tooltip: t('cancel'), icon: const Icon(Icons.close, color: C.muted), onPressed: _q.clear),
                ),
              ),
              const SizedBox(height: 14),
              if (q.isNotEmpty && hits.isEmpty) EmptyBox(t('set_none')),
              for (final h in hits) _Row(icon: _secIcon[h.$2]!, title: h.$1, sub: t(_secTitle[h.$2]!), onTap: () => _open(context, h.$2)),
              if (q.isEmpty) ...[
                _Row(
                    icon: _secIcon['profile']!,
                    title: t('edit_profile'),
                    sub: store.profile?['handle'] != null ? '@${store.profile!['handle']}' : null,
                    onTap: () => _open(context, 'profile')),
                _Row(icon: _secIcon['account']!, title: t('set_account'), sub: store.user?.email, onTap: () => _open(context, 'account')),
                _Row(icon: _secIcon['privacy']!, title: t('set_privacy'), sub: _onN(_privacyKeys()), onTap: () => _open(context, 'privacy')),
                _Row(icon: _secIcon['notif']!, title: t('notif_t'), sub: _onN(_notifKeys), onTap: () => _open(context, 'notif')),
                _Row(icon: _secIcon['data']!, title: t('set_data'), sub: t('set_data_sub'), onTap: () => _open(context, 'data')),
                _Row(icon: _secIcon['help']!, title: t('set_help'), sub: t('set_help_sub'), onTap: () => _open(context, 'help')),
                const SizedBox(height: 28),
                _Row(icon: Icons.logout, title: t('logout'), sub: store.user?.email, onTap: _logout, chevron: false),
              ],
            ],
          );
        },
      ),
    );
  }
}

/// One settings area on its own page.
class SettingsPage extends StatelessWidget {
  final String sec;
  const SettingsPage(this.sec, {super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(t(_secTitle[sec] ?? 'settings').toUpperCase(), style: mono(13, color: C.text))),
      body: ListenableBuilder(
        listenable: store,
        builder: (context, _) {
          if (store.user == null) return Center(child: Text(t('crew_login'), style: body(15)));
          return ListView(padding: const EdgeInsets.fromLTRB(18, 8, 18, 48), children: _items(context));
        },
      ),
    );
  }

  List<Widget> _items(BuildContext context) {
    switch (sec) {
      case 'profile':
        return [const AvatarEditor(), _ProfileForm()];
      case 'account':
        return [
          _Row(icon: Icons.alternate_email, title: t('set_email'), sub: store.user?.email ?? '', onTap: () => _changeEmail(context)),
          _Row(
            icon: Icons.lock_outline,
            title: t('reset_open'),
            onTap: () => Navigator.of(context).push(MaterialPageRoute(
                builder: (_) => ResetScreen(initialEmail: store.user?.email ?? ''))),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 14),
            child: Row(children: [
              Expanded(child: Text(t('language'), style: body(15.5))),
              const LangSwitch(),
            ]),
          ),
          Text('Rave Strngrs $appVersion', style: mono(10.5)),
        ];
      case 'privacy':
        return [
          _Switch(t('set_dm'), t('set_dm_sub'), 'dm_open'),
          _Switch(t('set_going'), t('set_going_sub'), 'going_visible'),
          if (v36 == true) ...[
            _Switch(mt('set_activity'), mt('set_activity_sub'), 'show_activity'),
            _Switch(mt('set_receipts'), mt('set_receipts_sub'), 'read_receipts'),
          ],
          const _LocRow(),
          const SizedBox(height: 18),
          _Row(icon: Icons.block, title: t('set_blocked'), onTap: () => _open(context, 'blocked')),
        ];
      case 'notif':
        return [
          _Switch(t('set_n_tickets'), t('set_n_tickets_sub'), 'notify_tickets'),
          _Switch(t('set_n_new'), t('set_n_new_sub'), 'notify_new'),
          _Switch(t('set_n_rem'), t('set_n_rem_sub'), 'notify_reminder'),
        ];
      case 'data':
        return [
          _Row(icon: Icons.download_outlined, title: t('set_export'), sub: t('set_export_sub'), onTap: () => exportMyData(context)),
          _Row(icon: Icons.privacy_tip_outlined, title: t('privacy_p'), onTap: () => openUrl(privacyUrl)),
          _Row(icon: Icons.gavel_outlined, title: t('terms_p'), onTap: () => openUrl(termsUrl)),
          _Row(icon: Icons.mail_outline, title: t('imprint_p'), onTap: () => openUrl(imprintUrl)),
          const SizedBox(height: 36),
          Align(alignment: Alignment.centerLeft, child: RsButton(t('del_acct'), onTap: () => deleteAccount(context))),
        ];
      case 'help':
        return [
          _Row(icon: Icons.mail_outline, title: t('set_contact'), sub: _mail, onTap: () => _mailto()),
          _Row(icon: Icons.bug_report_outlined, title: t('set_bug'), sub: t('set_bug_sub'), onTap: () => _mailto(t('set_bug_subj'))),
          const SizedBox(height: 14),
          Text('Rave Strngrs $appVersion', style: mono(10.5)),
        ];
    }
    return const [];
  }
}

Future<void> _mailto([String? subject]) async {
  try {
    await launchUrl(Uri(scheme: 'mailto', path: _mail, query: subject == null ? null : 'subject=${Uri.encodeComponent(subject)}'));
  } catch (_) {}
}

/// Data access (GDPR Art. 15/20): your own rows (RLS only returns yours) as a JSON file via the share sheet.
Future<void> exportMyData(BuildContext context) async {
  final u = store.user;
  if (u == null) return;
  toast(context, t('set_export_busy'));
  const q = [
    ['profile', 'profiles', 'id'], ['settings', 'user_settings', 'profile_id'], ['going', 'attendance', 'profile_id'],
    ['saved', 'bookmarks', 'profile_id'], ['following', 'follows', 'follower'], ['followers', 'follows', 'artist'],
    ['clubs_followed', 'venue_follows', 'profile_id'], ['organizers_followed', 'organizer_follows', 'profile_id'],
    ['reviews', 'reviews', 'author'], ['messages_sent', 'messages', 'sender'], ['crew_posts', 'crew_posts', 'author'],
    ['rides', 'rides', 'driver'], ['ticket_offers', 'ticket_offers', 'profile_id'], ['events_submitted', 'events', 'created_by'],
    ['blocked', 'blocks', 'blocker'], ['notifications', 'notifications', 'profile_id'],
  ];
  final rows = await Future.wait(q.map((x) async {
    try {
      return await sb.from(x[1]).select().eq(x[2], u.id).limit(10000);
    } catch (_) {
      return null;
    }
  }));
  final now = DateTime.now().toUtc().toIso8601String();
  final out = <String, Object?>{
    'exported_at': now,
    'account': {'id': u.id, 'email': u.email, 'created_at': u.createdAt},
    for (var i = 0; i < q.length; i++) q[i][0]: rows[i],
  };
  final name = 'rave-strngrs-daten-${now.substring(0, 10)}.json';
  final bytes = Uint8List.fromList(utf8.encode(const JsonEncoder.withIndent('  ').convert(out)));
  if (!context.mounted) return;
  final box = context.findRenderObject() as RenderBox?;
  try {
    await Share.shareXFiles(
      [XFile.fromData(bytes, mimeType: 'application/json', name: name)],
      fileNameOverrides: [name],
      sharePositionOrigin: box == null ? null : box.localToGlobal(Offset.zero) & box.size,
    );
  } catch (_) {
    if (context.mounted) toast(context, t('err'));
  }
}

Future<void> _changeEmail(BuildContext context) async {
  final ctrl = TextEditingController();
  final mail = await showDialog<String>(
    context: context,
    builder: (c) => AlertDialog(
      backgroundColor: C.surface,
      title: Text(t('set_email').toUpperCase(), style: mono(13, color: C.text)),
      content: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(t('set_email_hint'), style: body(14.5, color: C.muted)),
        const SizedBox(height: 10),
        TextField(
          controller: ctrl,
          autofocus: true,
          keyboardType: TextInputType.emailAddress,
          style: body(15),
          cursorColor: C.accent,
          decoration: InputDecoration(hintText: t('email')),
        ),
      ]),
      actions: [
        TextButton(onPressed: () => Navigator.pop(c), child: Text(t('cancel'))),
        TextButton(onPressed: () => Navigator.pop(c, ctrl.text.trim()), child: Text(t('ok'))),
      ],
    ),
  );
  ctrl.dispose();
  if (mail == null || !mail.contains('@') || mail == store.user?.email) return;
  try {
    await sb.auth.updateUser(UserAttributes(email: mail), emailRedirectTo: webUrl);
    if (context.mounted) toast(context, t('set_email_sent'));
  } on AuthException catch (e) {
    if (context.mounted) {
      toast(context, e.statusCode == '429' || e.message.toLowerCase().contains('rate') ? t('reset_rate') : e.message);
    }
  } catch (_) {
    if (context.mounted) toast(context, t('err'));
  }
}

/// Confirmation with typed word, then removes the account (RPC from DB 016).
Future<void> deleteAccount(BuildContext context) async {
  final ctrl = TextEditingController();
  final yes = await showDialog<bool>(
    context: context,
    builder: (c) => AlertDialog(
      backgroundColor: C.surface,
      title: Text(t('del_acct').toUpperCase(), style: mono(13, color: C.accent)),
      content: Column(mainAxisSize: MainAxisSize.min, children: [
        Text(t('del_q'), style: body(15)),
        const SizedBox(height: 12),
        TextField(controller: ctrl, autofocus: true, style: body(15), cursorColor: C.accent),
      ]),
      actions: [
        TextButton(onPressed: () => Navigator.pop(c, false), child: Text(t('cancel'))),
        TextButton(
          onPressed: () => Navigator.pop(c, ctrl.text.trim().toUpperCase() == t('del_word')),
          child: Text(t('del_acct'), style: const TextStyle(color: C.accent)),
        ),
      ],
    ),
  );
  ctrl.dispose();
  if (yes != true) return;
  try {
    // Profilbild zuerst löschen (public bucket, DSGVO Art. 17), Fehler ignorieren
    try {
      await sb.storage.from('avatars').remove(['${store.user!.id}/avatar.jpg']);
    } catch (_) {}
    await sb.rpc('delete_my_account');
    await sb.auth.signOut();
    if (context.mounted) {
      toast(context, t('deleted'));
      Navigator.of(context).popUntil((r) => r.isFirst);
    }
  } catch (_) {
    if (context.mounted) toast(context, t('err'));
  }
}

class _Row extends StatelessWidget {
  final IconData icon;
  final String title;
  final String? sub;
  final VoidCallback onTap;
  final bool chevron;
  const _Row({required this.icon, required this.title, this.sub, required this.onTap, this.chevron = true});
  @override
  Widget build(BuildContext context) => InkWell(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 14),
          decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
          child: Row(children: [
            Icon(icon, color: C.muted, size: 21),
            const SizedBox(width: 14),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(title, style: body(15.5)),
                if (sub != null && sub!.isNotEmpty) Text(sub!, style: body(13, color: C.muted)),
              ]),
            ),
            if (chevron) const Icon(Icons.chevron_right, color: C.muted),
          ]),
        ),
      );
}

class _Switch extends StatelessWidget {
  final String title, sub, keyName;
  const _Switch(this.title, this.sub, this.keyName);
  @override
  Widget build(BuildContext context) => Container(
        decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
        child: SwitchListTile(
          contentPadding: EdgeInsets.zero,
          value: store.setting(keyName),
          onChanged: (v) => store.saveSetting(keyName, v),
          activeThumbColor: C.ink,
          activeTrackColor: C.accent,
          title: Text(title, style: body(15.5)),
          subtitle: Text(sub, style: body(13, color: C.muted)),
        ),
      );
}

class _ProfileForm extends StatefulWidget {
  @override
  State<_ProfileForm> createState() => _ProfileFormState();
}

class _ProfileFormState extends State<_ProfileForm> {
  late final _name = TextEditingController(text: store.profile?['display_name'] as String? ?? '');
  late final _city = TextEditingController(text: store.profile?['city'] as String? ?? '');
  late final _bio = TextEditingController(text: store.profile?['bio'] as String? ?? '');
  bool _busy = false;

  @override
  void dispose() {
    _name.dispose();
    _city.dispose();
    _bio.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    final name = _name.text.trim();
    if (name.isEmpty) {
      toast(context, t('fill_all'));
      return;
    }
    setState(() => _busy = true);
    try {
      await sb.from('profiles').update({
        'display_name': name.length > 60 ? name.substring(0, 60) : name,
        'city': _city.text.trim().isEmpty ? null : _city.text.trim(),
        'bio': _bio.text.trim().isEmpty ? null : _bio.text.trim(),
      }).eq('id', store.user!.id);
      await store.loadMine();
      if (mounted) toast(context, t('saved_ok'));
    } catch (e) {
      debugPrint('profile save failed: $e');
      if (mounted) toast(context, t('err'));
    }
    if (mounted) setState(() => _busy = false);
  }

  Widget _field(String label, TextEditingController c, {int max = 60, int lines = 1}) => Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(label.toUpperCase(), style: mono(10.5)),
          TextField(
            controller: c,
            maxLength: max,
            minLines: lines,
            maxLines: lines == 1 ? 1 : 5,
            style: body(15.5),
            cursorColor: C.accent,
            decoration: const InputDecoration(counterText: ''),
          ),
        ]),
      );

  @override
  Widget build(BuildContext context) {
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      _field(t('set_name'), _name),
      _field(t('set_city'), _city),
      _field(t('set_bio'), _bio, max: 300, lines: 3),
      RsButton(_busy ? '…' : t('save'), primary: true, onTap: _busy ? null : _save),
    ]);
  }
}

class _BlockedScreen extends StatefulWidget {
  const _BlockedScreen();
  @override
  State<_BlockedScreen> createState() => _BlockedScreenState();
}

class _BlockedScreenState extends State<_BlockedScreen> {
  List<Map<String, dynamic>>? _rows;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final r = await sb.rpc('my_blocks') as List;
      if (mounted) setState(() => _rows = List<Map<String, dynamic>>.from(r));
    } catch (_) {
      if (mounted) setState(() => _rows = []);
    }
  }

  Future<void> _unblock(String id) async {
    try {
      await sb.from('blocks').delete().eq('blocker', store.user!.id).eq('blocked', id);
      _load();
    } catch (_) {
      if (mounted) toast(context, t('err'));
    }
  }

  @override
  Widget build(BuildContext context) {
    final rows = _rows;
    return Scaffold(
      appBar: AppBar(title: Text(t('set_blocked').toUpperCase(), style: mono(13, color: C.text))),
      body: ListView(
        padding: const EdgeInsets.all(18),
        children: [
          if (rows == null) const Center(child: CircularProgressIndicator()),
          if (rows != null && rows.isEmpty) EmptyBox(t('set_blocked_none')),
          for (final r in rows ?? const <Map<String, dynamic>>[])
            Container(
              padding: const EdgeInsets.symmetric(vertical: 12),
              decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
              child: Row(children: [
                Expanded(
                  child: Text(
                      ((r['display_name'] as String?)?.isNotEmpty ?? false) ? r['display_name'] as String : '@${r['handle']}',
                      style: body(15.5)),
                ),
                RsButton(t('unblock'), small: true, onTap: () => _unblock(r['blocked'] as String)),
              ]),
            ),
        ],
      ),
    );
  }
}

/// Standort-Zeile: zeigt an/aus und führt zum richtigen Schalter. Nichts wird gespeichert (Regel 7).
class _LocRow extends StatefulWidget {
  const _LocRow();
  @override
  State<_LocRow> createState() => _LocRowState();
}

class _LocRowState extends State<_LocRow> with WidgetsBindingObserver {
  bool? _on;
  bool _forever = false, _service = true;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _check();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState s) {
    if (s == AppLifecycleState.resumed) _check();
  }

  Future<void> _check() async {
    try {
      final service = await Geolocator.isLocationServiceEnabled();
      final p = await Geolocator.checkPermission();
      if (!mounted) return;
      setState(() {
        _service = service;
        _forever = p == LocationPermission.deniedForever;
        _on = service && (p == LocationPermission.whileInUse || p == LocationPermission.always);
      });
    } catch (_) {
      if (mounted) setState(() => _on = false);
    }
  }

  Future<void> _turnOn() async {
    try {
      if (!_service) {
        await Geolocator.openLocationSettings();
      } else if (_forever) {
        await Geolocator.openAppSettings();
      } else {
        final p = await Geolocator.requestPermission();
        if ((p == LocationPermission.whileInUse || p == LocationPermission.always) && mounted) {
          await locateCity(context);
        }
      }
    } catch (_) {}
    await _check();
  }

  @override
  Widget build(BuildContext context) {
    final on = _on == true;
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 12),
      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
      child: Row(children: [
        Icon(on ? Icons.location_on : Icons.location_off_outlined, color: on ? C.accent : C.muted, size: 21),
        const SizedBox(width: 14),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(t('loc_row'), style: body(15.5)),
            Text(_on == null ? '…' : (on ? t('loc_on') : t('loc_off_s')), style: body(13, color: C.muted)),
          ]),
        ),
        if (_on == false)
          RsButton(_forever || !_service ? t('loc_open_set') : t('loc_turn_on'), small: true, primary: true, onTap: _turnOn),
      ]),
    );
  }
}

// Messenger wie Instagram-DMs (DB 036), gleiche Tabellen und Regeln wie die Web-App.
// Ohne Migration 036 fällt alles auf den alten Stand zurück (my_chats2, nur Text, Sticker, Events).
import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:audioplayers/audioplayers.dart' as ap;
import 'package:image_picker/image_picker.dart';
import 'package:path_provider/path_provider.dart';
import 'package:record/record.dart' as rec;
import 'package:shared_preferences/shared_preferences.dart';
import 'package:speech_to_text/speech_to_text.dart' as stt;
import 'package:supabase_flutter/supabase_flutter.dart';

import 'data.dart';
import 'report.dart';
import 'screens/event_detail.dart';
import 'screens/inbox.dart';
import 'screens/person.dart';
import 'social.dart';
import 'strings.dart';
import 'theme.dart';
import 'widgets.dart';

// ---------------------------------------------------------------- Texte (DE + EN)
// Eigene Liste, damit strings.dart (gemeinsame Datei im Team) nicht wächst. Gleiche Wörter wie im Web (m_*).
const Map<String, Map<String, String>> _m = {
  'de': {
    'chats': 'Chats', 'search': 'Suchen', 'search_l': 'Chats, Leute und Nachrichten durchsuchen', 'new': 'Neue Nachricht',
    'req': 'Anfragen', 'req_n': 'Anfragen ({n})', 'msgs_h': 'Nachrichten', 'find_short': 'Raver finden', 'req_t': 'Nachrichtenanfragen',
    'req_sub': 'Nachrichten von Leuten, denen du nicht folgst. Sie sehen erst, dass du gelesen hast, wenn du annimmst.',
    'req_none': 'Keine Anfragen.', 'req_banner': '{n} möchte dir schreiben. Du folgst der Person nicht.',
    'req_hint': 'Erst wenn du annimmst, sieht die Person, dass du ihre Nachrichten gelesen hast.',
    'accept': 'Annehmen', 'decline': 'Löschen', 'arch': 'Archiv', 'arch_n': 'Archiv ({n})', 'arch_none': 'Nichts archiviert.',
    'f_all': 'Alle', 'f_unread': 'Ungelesen', 'f_groups': 'Gruppen', 'f_empty': 'Hier ist gerade nichts.',
    'pin': 'Anpinnen', 'pin_sub': 'Bleibt oben in deiner Chatliste.', 'unpin': 'Lösen', 'mute': 'Stummschalten',
    'mute_sub': 'Keine Hinweise und kein Zähler für diesen Chat.', 'unmute': 'Ton an', 'archive': 'Archivieren',
    'unarchive': 'Aus dem Archiv holen', 'archived': 'Archiviert', 'delete': 'Chat löschen',
    'delete_q': 'Chat löschen? Der Verlauf verschwindet nur bei dir.', 'deleted': 'Chat gelöscht', 'markread': 'Als gelesen markieren',
    'pinned': 'Angepinnt', 'muted': 'Stumm', 'online': 'Jetzt aktiv', 'active': 'Aktiv vor {t}', 'typing': 'tippt …',
    'typing_n': '{n} tippt …', 'reply': 'Antworten', 'reply_to': 'Antwort an {n}', 'you': 'Du', 'copy': 'Kopieren', 'copied': 'Kopiert',
    'fwd': 'Weiterleiten', 'fwd_t': 'Weiterleiten an', 'fwded': 'Weitergeleitet', 'edit': 'Bearbeiten', 'editing': 'Nachricht bearbeiten',
    'edited': 'Bearbeitet', 'unsend': 'Zurückziehen', 'unsend_q': 'Nachricht für alle zurückziehen?', 'unsent': 'Nachricht zurückgezogen',
    'report': 'Melden', 'sent': 'Gesendet', 'sending': 'Wird gesendet …', 'img': 'Foto', 'img_send': 'Foto senden',
    'img_cam': 'Kamera', 'img_gal': 'Galerie', 'img_err': 'Foto konnte nicht gesendet werden.', 'voice': 'Sprachnachricht',
    'voice_play': 'Antippen zum Abspielen', 'rec_on': 'Aufnahme läuft', 'rec_del': 'Aufnahme löschen', 'rec_send': 'Sprachnachricht senden', 'rec_rec': 'Sprachnachricht aufnehmen', 'mic_no': 'Kein Zugriff aufs Mikrofon. Du kannst es in den Einstellungen des Handys erlauben.', 'rec_err': 'Sprachnachricht konnte nicht gesendet werden.', 'voice_err': 'Sprachnachricht lässt sich hier nicht abspielen.', 'dict': 'Spracheingabe', 'dict_on': 'Ich höre zu …', 'dict_no': 'Spracheingabe geht auf diesem Handy gerade nicht.', 'dict_note': 'Spracheingabe nutzt die Spracherkennung deines Handys (Apple bzw. Google). Wir speichern davon nichts.', 'gal': 'Foto aus der Galerie', 'gif_t': 'GIFs', 'gif_ph': 'GIPHY durchsuchen', 'gif_none': 'Keine GIFs gefunden.', 'gif_err': 'GIFs konnten nicht geladen werden.', 'gif_by': 'Powered by GIPHY · Suche geht an GIPHY (USA)', 'cancel': 'Abbrechen', 'info': 'Chat-Infos', 'media': 'Geteilte Fotos',
    'find': 'Im Chat suchen', 'find_none': 'Nichts gefunden.', 'people': 'Leute', 'msgs': 'Nachrichten', 'sugg': 'Vorschläge',
    'events': 'Events', 'ev_none': 'Merk dir Events oder sag „Ich gehe hin“, dann kannst du sie hier teilen.',
    'quote_gone': 'Nachricht nicht mehr verfügbar', 'crew': 'Deine Crew', 'min2': 'Mindestens 2 Zeichen.', 'find_ph': 'Name oder @nutzername', 'tray': 'Sticker und Events', 'empty_t': 'Noch keine Chats', 'empty_p': 'Hier schreibst du mit Ravern, zum Beispiel mit Leuten, die zum selben Event gehen wie du.', 'find_ravers': 'Raver suchen', 'sugg_ev': 'Gehen auch zu deinen Events', 'goes_too': 'geht auch zu {e}', 'say_hi': 'Hallo sagen', 'hint': 'Tipp: Halt einen Chat gedrückt, dann kannst du ihn anpinnen, stummschalten oder archivieren.', 'hint_ok': 'Verstanden',
    'members': 'Mitglieder', 'leave': 'Gruppe verlassen', 'block': 'Blockieren', 'more': 'Mehr', 'settings': 'Einstellungen',
    'event_group': 'Event-Gruppe', 'seen': 'Gesehen', 'seen_n': 'Gesehen von {n}',
    'set_chats': 'Chats', 'set_activity': 'Aktivitätsstatus zeigen',
    'set_activity_sub': 'Leute, mit denen du chattest, sehen, ob du gerade aktiv bist. Ist es aus, siehst du das bei anderen auch nicht.',
    'set_receipts': 'Lesebestätigungen senden', 'set_receipts_sub': 'Andere sehen „Gesehen“, wenn du ihre Nachricht gelesen hast.',
    'min': 'Min.', 'hrs': 'Std.', 'day': 'Tag', 'days': 'Tagen',
  },
  'en': {
    'chats': 'Chats', 'search': 'Search', 'search_l': 'Search chats, people and messages', 'new': 'New message',
    'req': 'Requests', 'req_n': 'Requests ({n})', 'msgs_h': 'Messages', 'find_short': 'Find ravers', 'req_t': 'Message requests',
    'req_sub': 'Messages from people you don’t follow. They only see that you read them once you accept.',
    'req_none': 'No requests.', 'req_banner': '{n} wants to message you. You don’t follow them.',
    'req_hint': 'Only after you accept will they see that you have read their messages.',
    'accept': 'Accept', 'decline': 'Delete', 'arch': 'Archive', 'arch_n': 'Archive ({n})', 'arch_none': 'Nothing archived.',
    'f_all': 'All', 'f_unread': 'Unread', 'f_groups': 'Groups', 'f_empty': 'Nothing here right now.',
    'pin': 'Pin', 'pin_sub': 'Stays at the top of your chat list.', 'unpin': 'Unpin', 'mute': 'Mute',
    'mute_sub': 'No alerts and no counter for this chat.', 'unmute': 'Unmute', 'archive': 'Archive',
    'unarchive': 'Move out of archive', 'archived': 'Archived', 'delete': 'Delete chat',
    'delete_q': 'Delete chat? The history only disappears for you.', 'deleted': 'Chat deleted', 'markread': 'Mark as read',
    'pinned': 'Pinned', 'muted': 'Muted', 'online': 'Active now', 'active': 'Active {t} ago', 'typing': 'typing …',
    'typing_n': '{n} is typing …', 'reply': 'Reply', 'reply_to': 'Replying to {n}', 'you': 'You', 'copy': 'Copy', 'copied': 'Copied',
    'fwd': 'Forward', 'fwd_t': 'Forward to', 'fwded': 'Forwarded', 'edit': 'Edit', 'editing': 'Edit message',
    'edited': 'Edited', 'unsend': 'Unsend', 'unsend_q': 'Unsend this message for everyone?', 'unsent': 'Message unsent',
    'report': 'Report', 'sent': 'Sent', 'sending': 'Sending …', 'img': 'Photo', 'img_send': 'Send photo',
    'img_cam': 'Camera', 'img_gal': 'Gallery', 'img_err': 'Couldn’t send the photo.', 'voice': 'Voice message',
    'voice_play': 'Tap to play', 'rec_on': 'Recording', 'rec_del': 'Delete recording', 'rec_send': 'Send voice message', 'rec_rec': 'Record voice message', 'mic_no': 'No microphone access. You can allow it in your phone settings.', 'rec_err': 'Couldn’t send the voice message.', 'voice_err': 'This voice message can’t be played here.', 'dict': 'Dictate', 'dict_on': 'Listening …', 'dict_no': 'Dictation doesn’t work on this phone right now.', 'dict_note': 'Dictation uses your phone’s speech recognition (Apple or Google). We don’t store any of it.', 'gal': 'Photo from gallery', 'gif_t': 'GIFs', 'gif_ph': 'Search GIPHY', 'gif_none': 'No GIFs found.', 'gif_err': 'Couldn’t load GIFs.', 'gif_by': 'Powered by GIPHY · searches go to GIPHY (USA)', 'cancel': 'Cancel', 'info': 'Chat info', 'media': 'Shared photos',
    'find': 'Search in chat', 'find_none': 'Nothing found.', 'people': 'People', 'msgs': 'Messages', 'sugg': 'Suggestions',
    'events': 'Events', 'ev_none': 'Save events or tap “I’m going”, then you can share them here.',
    'quote_gone': 'Message no longer available', 'crew': 'Your crew', 'min2': 'At least 2 characters.', 'find_ph': 'Name or @username', 'tray': 'Stickers and events', 'empty_t': 'No chats yet', 'empty_p': 'This is where you message ravers, for example people going to the same event as you.', 'find_ravers': 'Find ravers', 'sugg_ev': 'Also going to your events', 'goes_too': 'also going to {e}', 'say_hi': 'Say hi', 'hint': 'Tip: press and hold a chat to pin, mute or archive it.', 'hint_ok': 'Got it',
    'members': 'Members', 'leave': 'Leave group', 'block': 'Block', 'more': 'More', 'settings': 'Settings',
    'event_group': 'Event group', 'seen': 'Seen', 'seen_n': 'Seen by {n}',
    'set_chats': 'Chats', 'set_activity': 'Show activity status',
    'set_activity_sub': 'People you chat with can see when you are active. If it is off, you will not see theirs either.',
    'set_receipts': 'Send read receipts', 'set_receipts_sub': 'Others see “Seen” when you have read their message.',
    'min': 'min', 'hrs': 'h', 'day': 'day', 'days': 'days',
  },
};

String mt(String key, [Map<String, Object>? vars]) {
  var s = _m[appLang]?[key] ?? _m['de']![key] ?? key;
  vars?.forEach((k, v) => s = s.replaceAll('{$k}', '$v'));
  return s;
}

// ---------------------------------------------------------------- Daten

/// null = noch unbekannt, true = Migration 036 ist eingespielt, false = alter Stand.
bool? v36;

List<Map<String, dynamic>> _maps(dynamic v) =>
    (v as List).map((e) => Map<String, dynamic>.from(e as Map)).toList();

/// Postfach: my_inbox (036), sonst my_chats2.
Future<List<Map<String, dynamic>>> fetchInbox() async {
  if (v36 != false) {
    try {
      final r = _maps(await sb.rpc('my_inbox'));
      v36 = true;
      return r;
    } catch (e) {
      if (v36 == true) rethrow;
      debugPrint('my_inbox not available, using my_chats2: $e');
      v36 = false;
    }
  }
  return _maps(await sb.rpc('my_chats2'));
}

/// Zähler unten am Tab: stumme Chats und Anfragen zählen nicht mit.
int unreadOf(List<Map<String, dynamic>> chats) => chats
    .where((c) => c['muted'] != true && c['is_request'] != true && c['archived_at'] == null)
    .fold<int>(0, (a, c) => a + ((c['unread'] as num?)?.toInt() ?? 0));

/// Wird bei neuen Nachrichten (Realtime) hochgezählt: Listen laden dann neu.
final inboxTick = ValueNotifier<int>(0);
RealtimeChannel? _inboxCh;
String? _inboxFor;
Timer? _inboxDebounce, _touchTimer;

/// Realtime fürs Postfach und „aktiv“-Status. Mehrfach aufrufen ist ok.
void startMessenger() {
  final uid = store.user?.id;
  if (uid == _inboxFor) return;
  _inboxFor = uid;
  if (_inboxCh != null) {
    sb.removeChannel(_inboxCh!);
    _inboxCh = null;
  }
  _touchTimer?.cancel();
  if (uid == null) return;
  void bump() {
    _inboxDebounce?.cancel();
    _inboxDebounce = Timer(const Duration(milliseconds: 600), () {
      inboxTick.value++;
      store.loadInbox();
    });
  }

  try {
    // RLS liefert nur Nachrichten aus eigenen Chats
    _inboxCh = sb
        .channel('rs-inbox-$uid')
        .onPostgresChanges(event: PostgresChangeEvent.insert, schema: 'public', table: 'messages', callback: (_) => bump())
        .subscribe();
  } catch (e) {
    debugPrint('inbox realtime failed: $e');
  }
  void touch() {
    if (v36 == true && store.setting('show_activity')) sb.rpc('touch_active').then((_) {}, onError: (_) {});
  }

  touch();
  _touchTimer = Timer.periodic(const Duration(seconds: 60), (_) => touch());
}

/// Aktivitätsstatus (DB 036): nur wenn beide ihn zeigen.
final Map<String, String> _act = {};
final _actIds = <String>{};
DateTime _actAt = DateTime(2000);
final actTick = ValueNotifier<int>(0);

Future<void> loadActivity(Iterable<String?> ids, {bool force = false}) async {
  if (v36 != true || store.user == null) return;
  for (final id in ids) {
    if (id != null && id != myId) _actIds.add(id);
  }
  if (_actIds.isEmpty) return;
  final now = DateTime.now();
  if (!force && now.difference(_actAt).inSeconds < 45) return;
  _actAt = now;
  try {
    final r = _maps(await sb.rpc('activity_of', params: {'p_ids': _actIds.take(60).toList()}));
    _act.clear();
    for (final a in r) {
      if (a['last_active_at'] != null) _act[a['profile_id'] as String] = a['last_active_at'] as String;
    }
    actTick.value++;
  } catch (e) {
    debugPrint('activity failed: $e');
  }
}

bool isOnline(String? id) {
  final a = id == null ? null : _act[id];
  return a != null && DateTime.now().difference(DateTime.parse(a)).inSeconds < 150;
}

String actText(String? id) {
  final a = id == null ? null : _act[id];
  if (a == null) return '';
  final m = DateTime.now().difference(DateTime.parse(a)).inMinutes;
  if (m < 3) return mt('online');
  if (m < 60) return mt('active', {'t': '$m ${mt('min')}'});
  final h = (m / 60).round();
  if (h < 24) return mt('active', {'t': '$h ${mt('hrs')}'});
  final d = (h / 24).round();
  return d < 7 ? mt('active', {'t': '$d ${d == 1 ? mt('day') : mt('days')}'}) : '';
}

/// Eigene Einstellung in conversation_members (Stumm, Anpinnen, Archiv, Löschen, Annehmen).
Future<bool> setMine(BuildContext context, int cid, Map<String, dynamic> patch, [String? msg]) async {
  try {
    await sb.from('conversation_members').update(patch).eq('conversation_id', cid).eq('profile_id', myId!);
    if (msg != null && context.mounted) toast(context, msg);
    inboxTick.value++;
    store.loadInbox();
    return true;
  } catch (e) {
    debugPrint('setMine failed: $e');
    if (context.mounted) showErr(context);
    return false;
  }
}

Future<bool> confirmBox(BuildContext context, String q, String yes) async =>
    await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        backgroundColor: C.surface,
        shape: const RoundedRectangleBorder(),
        content: Text(q, style: body(15)),
        actions: [
          TextButton(onPressed: () => Navigator.pop(c, false), child: Text(mt('cancel'))),
          TextButton(onPressed: () => Navigator.pop(c, true), child: Text(yes, style: const TextStyle(color: C.accent))),
        ],
      ),
    ) ==
    true;

Future<bool> deleteChat(BuildContext context, int cid) async {
  if (!await confirmBox(context, mt('delete_q'), mt('delete'))) return false;
  if (!context.mounted) return false;
  final now = DateTime.now().toUtc().toIso8601String();
  return setMine(context, cid, {'cleared_at': now, 'last_read_at': now, 'archived_at': null, 'pinned_at': null}, mt('deleted'));
}

String chatPreview(Map<String, dynamic> c) {
  if (c['last_deleted'] == true) return mt('unsent');
  final k = c['last_kind'] as String?;
  if (k == 'image') return '📷 ${mt('img')}';
  if (k == 'voice') return '🎤 ${mt('voice')}';
  final b = c['last_body'] as String?;
  return b == null ? '' : msgPreview(b);
}

String chatName(Map<String, dynamic> c) {
  if (c['is_group'] == true && c['title'] == null && c['event_id'] != null) {
    final e = store.events.where((x) => x.id == (c['event_id'] as num).toInt()).firstOrNull;
    if (e != null) return e.title;
  }
  return chatTitle(c);
}

Future<void> openChatRow(BuildContext context, Map<String, dynamic> c) => Navigator.of(context).push(MaterialPageRoute(
    builder: (_) => ChatScreen(
        conversationId: (c['conversation_id'] as num).toInt(),
        otherId: c['other_id'] as String?,
        otherName: chatName(c),
        isGroup: c['is_group'] == true,
        eventId: (c['event_id'] as num?)?.toInt())));

// Signierte Links für Fotos/Sprachnachrichten (Bucket chat-media ist privat)
final Map<String, (String, DateTime)> _media = {};
final Map<String, Uint8List> _localMedia = {}; // eben gesendet: direkt aus dem Speicher zeigen

String? mediaUrl(String? p) {
  final m = p == null ? null : _media[p];
  return m != null && m.$2.isAfter(DateTime.now()) ? m.$1 : null;
}

Future<bool> ensureUrls(Iterable<String> paths) async {
  final todo = paths.where((p) => mediaUrl(p) == null).toSet().toList();
  if (todo.isEmpty) return false;
  try {
    final r = await sb.storage.from('chat-media').createSignedUrlsResult(todo, 3600);
    final exp = DateTime.now().add(const Duration(minutes: 55));
    for (final s in r) {
      if (s is SignedUrlSuccess) _media[s.path] = (s.signedUrl, exp);
    }
    return true;
  } catch (e) {
    debugPrint('signed urls failed: $e');
    return false;
  }
}

// ---------------------------------------------------------------- Bilder ohne Standortdaten
// JPEG: EXIF/XMP/IPTC-Blöcke werden entfernt (dort stehen GPS und Kamera). Ist das Foto per EXIF gedreht,
// wird es neu gezeichnet (als PNG), damit es nicht schief ankommt.

class _ChatImg {
  final Uint8List bytes;
  final String type, ext;
  final int w, h;
  const _ChatImg(this.bytes, this.type, this.ext, this.w, this.h);
}

int _u16(Uint8List b, int i, bool le) => le ? b[i] | (b[i + 1] << 8) : (b[i] << 8) | b[i + 1];
int _u32(Uint8List b, int i, bool le) =>
    le ? b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24) : (b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3];

int _jpegOrientation(Uint8List b) {
  var i = 2;
  while (i + 4 < b.length && b[i] == 0xFF) {
    final mk = b[i + 1];
    if (mk == 0xDA) break;
    final len = (b[i + 2] << 8) | b[i + 3];
    if (mk == 0xE1 && i + 18 < b.length && b[i + 4] == 0x45 && b[i + 5] == 0x78 && b[i + 6] == 0x69 && b[i + 7] == 0x66) {
      final t = i + 10;
      final le = b[t] == 0x49;
      final ifd = t + _u32(b, t + 4, le);
      if (ifd + 2 > b.length) return 1;
      final n = _u16(b, ifd, le);
      for (var k = 0; k < n; k++) {
        final e = ifd + 2 + k * 12;
        if (e + 10 > b.length) break;
        if (_u16(b, e, le) == 0x0112) return _u16(b, e + 8, le);
      }
      return 1;
    }
    i += 2 + len;
  }
  return 1;
}

Uint8List? _stripJpeg(Uint8List b) {
  final out = BytesBuilder(copy: false)..add([0xFF, 0xD8]);
  var i = 2;
  while (i + 4 <= b.length) {
    if (b[i] != 0xFF) return null;
    final mk = b[i + 1];
    if (mk == 0xDA) {
      out.add(Uint8List.sublistView(b, i));
      return out.takeBytes();
    }
    if ((mk >= 0xD0 && mk <= 0xD7) || mk == 0x01) {
      out.add(Uint8List.sublistView(b, i, i + 2));
      i += 2;
      continue;
    }
    final len = (b[i + 2] << 8) | b[i + 3];
    final end = i + 2 + len;
    if (end > b.length) return null;
    final drop = mk == 0xE1 || mk == 0xEC || mk == 0xED || mk == 0xFE; // EXIF/XMP, IPTC, Kommentare
    if (!drop) out.add(Uint8List.sublistView(b, i, end));
    i = end;
  }
  return null;
}

Future<_ChatImg?> _prepareImage(Uint8List raw) async {
  try {
    final isJpeg = raw.length > 4 && raw[0] == 0xFF && raw[1] == 0xD8;
    if (isJpeg && _jpegOrientation(raw) <= 1) {
      final s = _stripJpeg(raw);
      if (s != null) {
        final buf = await ui.ImmutableBuffer.fromUint8List(s);
        final d = await ui.ImageDescriptor.encoded(buf);
        final img = _ChatImg(s, 'image/jpeg', 'jpg', d.width, d.height);
        d.dispose();
        buf.dispose();
        return img;
      }
    }
    // gedreht oder anderes Format: neu zeichnen (Flutter dreht beim Dekodieren richtig), max. 1280 px
    var codec = await ui.instantiateImageCodec(raw);
    var frame = await codec.getNextFrame();
    var w = frame.image.width, h = frame.image.height;
    if (math.max(w, h) > 1280) {
      frame.image.dispose();
      codec = await ui.instantiateImageCodec(raw, targetWidth: w >= h ? 1280 : null, targetHeight: h > w ? 1280 : null);
      frame = await codec.getNextFrame();
      w = frame.image.width;
      h = frame.image.height;
    }
    final bd = await frame.image.toByteData(format: ui.ImageByteFormat.png);
    frame.image.dispose();
    if (bd == null) return null;
    return _ChatImg(bd.buffer.asUint8List(), 'image/png', 'png', w, h);
  } catch (e) {
    debugPrint('prepare image failed: $e');
    return null;
  }
}

String _mediaPath(int cid, String ext) =>
    '$cid/$myId/${DateTime.now().millisecondsSinceEpoch.toRadixString(36)}${math.Random().nextInt(1 << 30).toRadixString(36)}.$ext';

// ---------------------------------------------------------------- Instagram-Layout: Farben und Formen
const _igOther = Color(0xFF26262A); // Blasen der anderen und Eingabe-Pille
const _igGrad = LinearGradient(
    begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFFFF6A3D), Color(0xFFFF2B1C), Color(0xFFC2140B)]);

/// 22 px rund, an Folgeblasen derselben Person innen nur 6 px (wie Instagram).
BorderRadius _igRadius(bool me, bool first, bool last) {
  const big = Radius.circular(22), small = Radius.circular(6);
  return me
      ? BorderRadius.only(topLeft: big, bottomLeft: big, topRight: first ? big : small, bottomRight: last ? big : small)
      : BorderRadius.only(topRight: big, bottomRight: big, topLeft: first ? big : small, bottomLeft: last ? big : small);
}

// ---------------------------------------------------------------- Sprachnachrichten abspielen (ein Player für alle)
class _VoicePlayer {
  static final ap.AudioPlayer _p = ap.AudioPlayer();
  static final ValueNotifier<int> tick = ValueNotifier(0);
  static String? path;
  static bool playing = false;
  static Duration pos = Duration.zero, dur = Duration.zero;
  static bool _init = false;

  static void _setup() {
    if (_init) return;
    _init = true;
    _p.onPlayerStateChanged.listen((st) {
      playing = st == ap.PlayerState.playing;
      tick.value++;
    });
    _p.onPositionChanged.listen((d) {
      pos = d;
      tick.value++;
    });
    _p.onDurationChanged.listen((d) {
      dur = d;
      tick.value++;
    });
    _p.onPlayerComplete.listen((_) {
      playing = false;
      pos = Duration.zero;
      tick.value++;
    });
  }

  static Future<void> toggle(BuildContext context, String mediaPath) async {
    _setup();
    if (path == mediaPath) {
      if (playing) {
        await _p.pause();
      } else {
        await _p.resume();
      }
      return;
    }
    await ensureUrls([mediaPath]);
    final u = mediaUrl(mediaPath);
    if (u == null) {
      if (context.mounted) toast(context, mt('voice_err'));
      return;
    }
    path = mediaPath;
    pos = Duration.zero;
    dur = Duration.zero;
    tick.value++;
    try {
      await _p.stop();
      await _p.play(ap.UrlSource(u));
    } catch (e) {
      // z. B. WebM aus dem Browser auf älteren iPhones: dann über den Player des Handys öffnen
      debugPrint('voice play failed: $e');
      playing = false;
      tick.value++;
      openUrl(u);
    }
  }

  static Future<void> stop() async {
    if (path == null) return;
    try {
      await _p.stop();
    } catch (_) {}
    path = null;
    playing = false;
    tick.value++;
  }
}

// ---------------------------------------------------------------- GIFs über GIPHY (nur wenn giphyKey in data.dart steht)
Future<List<String>> _gifSearch(String q) async {
  if (giphyKey.isEmpty) return [];
  final qs = q.trim();
  final uri = Uri.https('api.giphy.com', '/v1/gifs/${qs.isEmpty ? 'trending' : 'search'}', {
    'api_key': giphyKey,
    'limit': '24',
    'rating': 'pg-13',
    'bundle': 'messaging_non_clips',
    if (qs.isNotEmpty) 'q': qs.length > 50 ? qs.substring(0, 50) : qs,
    if (qs.isNotEmpty) 'lang': appLang,
  });
  final client = HttpClient();
  try {
    final req = await client.getUrl(uri);
    final res = await req.close();
    if (res.statusCode != 200) throw Exception('giphy ${res.statusCode}');
    final j = jsonDecode(await res.transform(utf8.decoder).join()) as Map<String, dynamic>;
    final ok = RegExp(r'^[A-Za-z0-9]{4,40}$');
    return [
      for (final g in (j['data'] as List? ?? const []))
        if (g is Map && g['id'] is String && ok.hasMatch(g['id'] as String)) g['id'] as String
    ];
  } finally {
    client.close();
  }
}

class _GifPicker extends StatefulWidget {
  final void Function(String id) onPick;
  const _GifPicker({required this.onPick});
  @override
  State<_GifPicker> createState() => _GifPickerState();
}

class _GifPickerState extends State<_GifPicker> {
  final _q = TextEditingController();
  Timer? _deb;
  List<String>? _items;
  bool _err = false;

  @override
  void initState() {
    super.initState();
    gifConsent = true; // wer das GIF-Fach öffnet, lädt GIFs von GIPHY
    _run('');
  }

  @override
  void dispose() {
    _deb?.cancel();
    _q.dispose();
    super.dispose();
  }

  Future<void> _run(String q) async {
    setState(() => _err = false);
    try {
      final r = await _gifSearch(q);
      if (mounted && _q.text.trim() == q.trim()) setState(() => _items = r);
    } catch (e) {
      debugPrint('gif search failed: $e');
      if (mounted) setState(() {
        _err = true;
        _items = [];
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final it = _items;
    return Column(children: [
      Padding(
        padding: const EdgeInsets.fromLTRB(12, 10, 12, 6),
        child: TextField(
          controller: _q,
          style: body(15),
          textInputAction: TextInputAction.search,
          onChanged: (v) {
            _deb?.cancel();
            _deb = Timer(const Duration(milliseconds: 350), () => _run(v));
          },
          decoration: InputDecoration(
            hintText: mt('gif_ph'),
            prefixIcon: const Icon(Icons.search, color: C.muted),
            filled: true,
            fillColor: _igOther,
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
            enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
            focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
            contentPadding: const EdgeInsets.symmetric(vertical: 10),
          ),
        ),
      ),
      Expanded(
        child: it == null
            ? const Center(child: CircularProgressIndicator())
            : it.isEmpty
                ? Center(child: Text(mt(_err ? 'gif_err' : 'gif_none'), style: body(14, color: C.muted)))
                : GridView.count(
                    crossAxisCount: 3,
                    mainAxisSpacing: 4,
                    crossAxisSpacing: 4,
                    padding: const EdgeInsets.all(12),
                    children: [
                      for (final id in it)
                        InkWell(
                          onTap: () => widget.onPick(id),
                          child: ClipRRect(
                            borderRadius: BorderRadius.circular(8),
                            child: Image.network('https://i.giphy.com/media/$id/200w.webp',
                                fit: BoxFit.cover, errorBuilder: (_, __, ___) => const ColoredBox(color: _igOther)),
                          ),
                        ),
                    ],
                  ),
      ),
      Padding(
        padding: const EdgeInsets.fromLTRB(12, 0, 12, 8),
        child: Text(mt('gif_by'), style: body(11.5, color: C.muted)),
      ),
    ]);
  }
}

// ---------------------------------------------------------------- Kleine Bausteine

/// Text mit anklickbaren Links.
class LinkText extends StatefulWidget {
  final String text;
  final TextStyle style;
  const LinkText(this.text, {super.key, required this.style});
  @override
  State<LinkText> createState() => _LinkTextState();
}

class _LinkTextState extends State<LinkText> {
  static final _re = RegExp(r'https?://[^\s<>"]+', caseSensitive: false);
  final _recs = <TapGestureRecognizer>[];

  @override
  void dispose() {
    for (final r in _recs) {
      r.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    for (final r in _recs) {
      r.dispose();
    }
    _recs.clear();
    final s = widget.text;
    final spans = <InlineSpan>[];
    var last = 0;
    for (final m in _re.allMatches(s)) {
      var url = m.group(0)!;
      final trail = RegExp(r'[.,!?;:)\]]+$').firstMatch(url);
      if (trail != null) url = url.substring(0, trail.start);
      if (m.start > last) spans.add(TextSpan(text: s.substring(last, m.start)));
      final rec = TapGestureRecognizer()..onTap = () => openUrl(url);
      _recs.add(rec);
      spans.add(TextSpan(
          text: url, recognizer: rec, style: const TextStyle(decoration: TextDecoration.underline)));
      last = m.start + url.length;
    }
    if (last < s.length) spans.add(TextSpan(text: s.substring(last)));
    return Text.rich(TextSpan(style: widget.style, children: spans));
  }
}

/// Avatar mit grünem Punkt, wenn die Person gerade aktiv ist.
class AvatarDot extends StatelessWidget {
  final String name;
  final String? url, uid;
  final double size;
  const AvatarDot(this.name, {super.key, this.url, this.uid, this.size = 40});
  @override
  Widget build(BuildContext context) => ValueListenableBuilder<int>(
        valueListenable: actTick,
        builder: (_, __, ___) => Stack(clipBehavior: Clip.none, children: [
          Avatar(name, size: size, url: url, round: true),
          if (isOnline(uid))
            Positioned(
              right: -2,
              bottom: -2,
              child: Container(
                width: math.max(10, size * 0.26),
                height: math.max(10, size * 0.26),
                decoration: BoxDecoration(color: C.green, shape: BoxShape.circle, border: Border.all(color: C.bg, width: 2)),
              ),
            ),
        ]),
      );
}

/// Event-Gruppen zeigen das Datum statt eines Bildes.
class EventTile extends StatelessWidget {
  final Ev e;
  final double size;
  const EventTile(this.e, {super.key, this.size = 40});
  @override
  Widget build(BuildContext context) => Container(
        width: size,
        height: size,
        decoration: const BoxDecoration(color: C.accent, shape: BoxShape.circle),
        alignment: Alignment.center,
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Text('${e.start.day}', style: display(size * 0.42, color: C.ink).copyWith(height: 1)),
          Text(fmtMon(e.start).toUpperCase(), style: body(size * 0.2, color: C.ink, weight: FontWeight.w700)),
        ]),
      );
}

Widget chatAvatar(Map<String, dynamic> c, {double size = 54}) {
  final eid = (c['event_id'] as num?)?.toInt();
  if (eid != null) {
    final e = store.events.where((x) => x.id == eid).firstOrNull;
    if (e != null) return EventTile(e, size: size);
  }
  final name = chatName(c);
  if (c['is_group'] == true) return Avatar(name, size: size, round: true);
  final oid = c['other_id'] as String?;
  return AvatarDot(name, size: size, uid: oid, url: c['other_avatar'] as String? ?? store.avatars[oid]);
}

class SheetItem {
  final String key, label;
  final IconData icon;
  final bool danger;
  const SheetItem(this.key, this.icon, this.label, {this.danger = false});
}

Future<String?> showSheet(BuildContext context, {String? title, Widget? head, required List<SheetItem> items}) =>
    showModalBottomSheet<String>(
      context: context,
      backgroundColor: C.surface,
      shape: const Border(top: BorderSide(color: C.accent, width: 2)),
      builder: (c) => SafeArea(
        child: SingleChildScrollView(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            if (title != null)
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 14, 16, 4),
                child: Text(title, style: body(13, color: C.muted), textAlign: TextAlign.center),
              ),
            if (head != null) head,
            for (final it in items)
              InkWell(
                onTap: () => Navigator.pop(c, it.key),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 15),
                  decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
                  child: Row(children: [
                    Icon(it.icon, size: 21, color: it.danger ? C.accent : C.muted),
                    const SizedBox(width: 14),
                    Expanded(child: Text(it.label, style: body(15.5, color: it.danger ? C.accent : C.text))),
                  ]),
                ),
              ),
            const SizedBox(height: 6),
          ]),
        ),
      ),
    );

/// Menü einer Chat-Zeile (langes Drücken oder ⋯).
Future<void> chatRowMenu(BuildContext context, Map<String, dynamic> c) async {
  if (v36 != true) return;
  final cid = (c['conversation_id'] as num).toInt();
  final unread = ((c['unread'] as num?)?.toInt() ?? 0) > 0;
  final pick = await showSheet(context, title: chatName(c), items: [
    SheetItem(c['pinned_at'] != null ? 'unpin' : 'pin', Icons.push_pin_outlined, mt(c['pinned_at'] != null ? 'unpin' : 'pin')),
    SheetItem(c['muted'] == true ? 'unmute' : 'mute', c['muted'] == true ? Icons.volume_up_outlined : Icons.volume_off_outlined,
        mt(c['muted'] == true ? 'unmute' : 'mute')),
    if (unread) SheetItem('read', Icons.done_all, mt('markread')),
    SheetItem(c['archived_at'] != null ? 'unarch' : 'arch', Icons.archive_outlined, mt(c['archived_at'] != null ? 'unarchive' : 'archive')),
    SheetItem('delete', Icons.delete_outline, mt('delete'), danger: true),
  ]);
  if (pick == null || !context.mounted) return;
  final now = DateTime.now().toUtc().toIso8601String();
  switch (pick) {
    case 'pin':
      await setMine(context, cid, {'pinned_at': now});
    case 'unpin':
      await setMine(context, cid, {'pinned_at': null});
    case 'mute':
      await setMine(context, cid, {'muted_until': '2999-01-01T00:00:00Z'}, mt('muted'));
    case 'unmute':
      await setMine(context, cid, {'muted_until': null});
    case 'read':
      await setMine(context, cid, {'last_read_at': now});
    case 'arch':
      await setMine(context, cid, {'archived_at': now}, mt('archived'));
    case 'unarch':
      await setMine(context, cid, {'archived_at': null});
    case 'delete':
      await deleteChat(context, cid);
  }
}

/// Eine Zeile im Postfach wie bei Instagram: großes Bild, fett wenn ungelesen, Vorschau · Zeit, Punkt.
class ChatTile extends StatelessWidget {
  final Map<String, dynamic> c;
  final VoidCallback onBack;
  const ChatTile(this.c, {super.key, required this.onBack});
  @override
  Widget build(BuildContext context) {
    final group = c['is_group'] == true;
    final name = chatName(c);
    final unread = (c['unread'] as num?)?.toInt() ?? 0;
    final muted = c['muted'] == true;
    final mineLast = c['last_sender'] == myId;
    final prev = chatPreview(c);
    final hot = unread > 0 && !muted;
    final line = unread > 1 && !muted
        ? t('unread_n', {'n': unread})
        : prev.isEmpty
            ? (group ? t('members_n', {'n': c['members'] ?? 1}) : t('chat_start'))
            : '${mineLast ? '${mt('you')}: ' : (group && c['last_sender_name'] != null ? '${c['last_sender_name']}: ' : '')}$prev';
    return Semantics(
      button: true,
      label: '$name. $line',
      child: InkWell(
        onTap: () async {
          await openChatRow(context, c);
          onBack();
        },
        onLongPress: v36 == true ? () => chatRowMenu(context, c) : null,
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 9),
          child: Row(children: [
            ExcludeSemantics(child: chatAvatar(c)),
            const SizedBox(width: 14),
            Expanded(
              child: ExcludeSemantics(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    Flexible(
                      child: Text(name,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: body(15.5, weight: hot ? FontWeight.w800 : FontWeight.w600)),
                    ),
                    if (c['other_verified'] == true) const Text(' ✓', style: TextStyle(color: C.accent, fontWeight: FontWeight.w800)),
                    if (group && c['event_id'] != null) Text('  ${mt('event_group')}', style: body(12, color: C.muted)),
                  ]),
                  const SizedBox(height: 3),
                  Row(children: [
                    Flexible(
                      child: Text(line,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: body(14, color: hot ? C.text : C.muted, weight: hot ? FontWeight.w600 : FontWeight.w400)),
                    ),
                    if (c['last_at'] != null) Text(' · ${ago(c['last_at'] as String?)}', style: body(14, color: C.muted)),
                  ]),
                ]),
              ),
            ),
            if (c['pinned_at'] != null) const Padding(padding: EdgeInsets.only(left: 6), child: Icon(Icons.push_pin_outlined, size: 15, color: C.muted)),
            if (muted) const Padding(padding: EdgeInsets.only(left: 6), child: Icon(Icons.volume_off_outlined, size: 15, color: C.muted)),
            if (unread > 0)
              Padding(
                padding: const EdgeInsets.only(left: 8),
                child: Container(
                    width: 10, height: 10, decoration: BoxDecoration(color: muted ? C.muted : C.accent, shape: BoxShape.circle)),
              ),
          ]),
        ),
      ),
    );
  }
}

// ---------------------------------------------------------------- Postfach (Tab „Chats“)

class MessengerHome extends StatefulWidget {
  final Widget? footer; // z. B. Crew-Suche unter der Liste
  const MessengerHome({super.key, this.footer});
  @override
  State<MessengerHome> createState() => _MessengerHomeState();
}

class _MessengerHomeState extends State<MessengerHome> {
  List<Map<String, dynamic>>? _chats;
  List<Map<String, dynamic>>? _sugg; // Leute von deinen Events
  bool _hintSeen = true;
  final _q = TextEditingController();
  Timer? _deb;
  List<Map<String, dynamic>>? _people, _found;
  String? _loadedFor;

  @override
  void initState() {
    super.initState();
    inboxTick.addListener(_load);
    SharedPreferences.getInstance().then((p) {
      if (mounted && p.getBool('hint_chat') != true) setState(() => _hintSeen = false);
    }).catchError((_) {});
  }

  @override
  void dispose() {
    inboxTick.removeListener(_load);
    _deb?.cancel();
    _q.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    _loadedFor = store.user?.id;
    if (store.user == null) return;
    try {
      final r = await fetchInbox();
      if (!mounted) return;
      setState(() => _chats = r);
      store.loadAvatars(r.map((c) => c['other_id'] as String?));
      loadActivity([...r.map((c) => c['other_id'] as String?), ...store.following.keys]);
    } catch (e) {
      debugPrint('inbox failed: $e');
      if (mounted) setState(() => _chats ??= []);
    }
  }

  void _search(String v) {
    _deb?.cancel();
    setState(() {});
    final s = v.trim().replaceAll(RegExp(r'^@'), '').replaceAll(RegExp(r'''[%_,()*\\:."'`]'''), '');
    if (s.length < 2) {
      setState(() => _people = _found = null);
      return;
    }
    _deb = Timer(const Duration(milliseconds: 300), () async {
      try {
        final p = await sb
            .from('profiles')
            .select('id,handle,display_name,avatar_url,verified,city')
            .or('handle.ilike.%$s%,display_name.ilike.%$s%')
            .neq('id', myId!)
            .order('verified', ascending: false)
            .limit(20);
        List<Map<String, dynamic>> f = [];
        if (v36 == true) {
          try {
            f = _maps(await sb.rpc('search_messages', params: {'p_q': v.trim()}));
          } catch (_) {}
        }
        if (!mounted || _q.text != v) return;
        setState(() {
          _people = List<Map<String, dynamic>>.from(p);
          _found = f;
        });
      } catch (e) {
        debugPrint('search failed: $e');
      }
    });
  }

  /// Leute, die zu denselben Events gehen (für neue Raver ohne Chats).
  Future<void> _loadSugg() async {
    if (_sugg != null) return;
    final evs = {for (final e in store.visibleEvents) if (store.going.contains(e.id)) e.id};
    final byPerson = <String, int>{};
    for (final a in store.attRows) {
      final pid = a['profile_id'] as String?;
      if (pid != null && pid != myId && evs.contains(a['event_id'])) byPerson[pid] ??= (a['event_id'] as num).toInt();
    }
    if (byPerson.isEmpty) {
      if (mounted) setState(() => _sugg = []);
      return;
    }
    try {
      final r = await sb.from('profiles').select('id,handle,display_name,avatar_url,verified').inFilter('id', byPerson.keys.take(8).toList());
      if (!mounted) return;
      setState(() => _sugg = [for (final p in r) {...p, '_ev': byPerson[p['id']]}]);
      loadActivity(byPerson.keys);
    } catch (_) {
      if (mounted) setState(() => _sugg = []);
    }
  }

  Widget _lineLink(String label, bool hot, VoidCallback onTap) => InkWell(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 2),
          decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
          child: Row(children: [
            Expanded(child: Text(label, style: body(15, color: hot ? C.accent : C.text, weight: FontWeight.w700))),
            Icon(Icons.chevron_right, color: hot ? C.accent : C.muted),
          ]),
        ),
      );

  /// Crew-Reihe wie die Notizen bei Instagram: „Raver finden“, deine nächsten Event-Gruppen, dann Leute von deinen Events.
  /// Die Blase über dem Bild zeigt echte Daten (Event-Gruppe bzw. gemeinsames Event).
  Widget _crewRow(void Function(Widget) go) {
    _loadSugg();
    final evs = store.visibleEvents.where((e) => store.going.contains(e.id)).take(4).toList();
    final ppl = (_sugg ?? const <Map<String, dynamic>>[]).take(12).toList();
    final anyNote = evs.isNotEmpty || ppl.any((p) => p['_ev'] != null);
    Widget item({required Widget pic, required String label, String? note, required VoidCallback onTap, String? sem}) => Semantics(
          button: true,
          label: sem ?? label,
          child: InkWell(
            onTap: onTap,
            borderRadius: BorderRadius.circular(12),
            child: SizedBox(
              width: 84,
              child: ExcludeSemantics(
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  if (anyNote)
                    Container(
                      height: 30,
                      constraints: const BoxConstraints(maxWidth: 80),
                      margin: const EdgeInsets.only(bottom: 2),
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(color: note == null ? Colors.transparent : const Color(0xFF2F2F34), borderRadius: BorderRadius.circular(14)),
                      alignment: Alignment.center,
                      child: note == null
                          ? null
                          : Text(note, maxLines: 2, overflow: TextOverflow.ellipsis, textAlign: TextAlign.center, style: body(10.5).copyWith(height: 1.15)),
                    ),
                  pic,
                  const SizedBox(height: 6),
                  Text(label, maxLines: 1, overflow: TextOverflow.ellipsis, style: body(12, color: C.muted)),
                ]),
              ),
            ),
          ),
        );
    return SizedBox(
      height: anyNote ? 136 : 104,
      child: ListView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.only(top: 14),
        children: [
          item(
            pic: Container(
              width: 64,
              height: 64,
              decoration: const BoxDecoration(color: _igOther, shape: BoxShape.circle),
              child: const Icon(Icons.add, size: 30, color: C.text),
            ),
            label: mt('find_short'),
            onTap: () => go(const NewMessageScreen()),
          ),
          for (final e in evs)
            item(
              pic: Container(
                padding: const EdgeInsets.all(2),
                decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: C.accent, width: 2)),
                child: EventTile(e, size: 58),
              ),
              label: e.title,
              note: mt('event_group'),
              sem: '${mt('event_group')}: ${e.title}',
              onTap: () => openEventGroup(context, e),
            ),
          for (final p in ppl)
            Builder(builder: (context) {
              final id = p['id'] as String;
              final name = personName(p);
              final ev = store.events.where((x) => x.id == p['_ev']).firstOrNull;
              return item(
                pic: AvatarDot(name, size: 64, uid: id, url: p['avatar_url'] as String?),
                label: name.split(' ').first,
                note: ev?.title,
                sem: name,
                onTap: () => openChat(context, id, name),
              );
            }),
        ],
      ),
    );
  }

  List<Widget> _empty() {
    final hasEv = store.visibleEvents.any((e) => store.going.contains(e.id));
    _loadSugg();
    return [
      Container(
        margin: const EdgeInsets.only(top: 18),
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(border: Border.all(color: C.line2)),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(mt('empty_t').toUpperCase(), style: display(22)),
          const SizedBox(height: 6),
          Text(mt('empty_p'), style: body(15, color: C.muted)),
          const SizedBox(height: 14),
          Wrap(spacing: 8, runSpacing: 8, children: [
            RsButton(mt('find_ravers'), primary: true, onTap: () => Navigator.of(context).push(MaterialPageRoute(builder: (_) => const NewMessageScreen()))),
            if (!hasEv) RsButton(t('tab_events'), onTap: () => tabIndex.value = 1),
          ]),
        ]),
      ),
      if ((_sugg ?? []).isNotEmpty) ...[
        Section(1, mt('sugg_ev')),
        for (final p in _sugg!)
          Builder(builder: (context) {
            final id = p['id'] as String;
            final name = personName(p);
            final ev = store.events.where((e) => e.id == p['_ev']).firstOrNull;
            return Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: Row(children: [
                InkWell(onTap: () => openPerson(context, id), child: AvatarDot(name, size: 44, uid: id, url: p['avatar_url'] as String?)),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(name, style: body(15, weight: FontWeight.w700)),
                    if (ev != null) Text(mt('goes_too', {'e': ev.title}), maxLines: 1, overflow: TextOverflow.ellipsis, style: body(13, color: C.muted)),
                  ]),
                ),
                RsButton(mt('say_hi'), small: true, primary: true, onTap: () => openChat(context, id, name)),
              ]),
            );
          }),
      ],
    ];
  }


  List<Widget> _results() {
    final q = _q.text.trim().toLowerCase();
    final chats = (_chats ?? []).where((c) => chatName(c).toLowerCase().contains(q) || '${c['other_handle'] ?? ''}'.contains(q)).take(8);
    return [
      Section(1, mt('chats')),
      if (chats.isEmpty) Text(mt('find_none'), style: body(14, color: C.muted)),
      for (final c in chats) ChatTile(c, onBack: _load),
      Section(2, mt('people')),
      if (q.length < 2)
        Text(mt('min2'), style: body(14, color: C.muted))
      else if (_people == null)
        const Padding(padding: EdgeInsets.all(14), child: Center(child: CircularProgressIndicator()))
      else if (_people!.isEmpty)
        Text(mt('find_none'), style: body(14, color: C.muted))
      else
        for (final p in _people!) _PersonRow(p),
      if (v36 == true && q.length >= 2) ...[
        Section(3, mt('msgs')),
        if (_found == null)
          const SizedBox.shrink()
        else if (_found!.isEmpty)
          Text(mt('find_none'), style: body(14, color: C.muted))
        else
          for (final m in _found!)
            Builder(builder: (context) {
              final c = (_chats ?? []).where((x) => x['conversation_id'] == m['conversation_id']).firstOrNull;
              if (c == null) return const SizedBox.shrink();
              return ListTile(
                contentPadding: EdgeInsets.zero,
                leading: chatAvatar(c, size: 44),
                title: Text(chatName(c), style: body(15, weight: FontWeight.w700)),
                subtitle: Text('${m['body'] ?? ''}', maxLines: 2, overflow: TextOverflow.ellipsis, style: body(13.5, color: C.muted)),
                trailing: Text(ago(m['created_at'] as String?), style: body(12, color: C.muted)),
                onTap: () => openChatRow(context, c),
              );
            }),
      ],
    ];
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: Listenable.merge([store, tabIndex]),
      builder: (context, _) {
        if (tabIndex.value == 3 && _loadedFor != store.user?.id) {
          _loadedFor = store.user?.id;
          WidgetsBinding.instance.addPostFrameCallback((_) {
            startMessenger();
            _load();
          });
        }
        final all = _chats ?? [];
        final reqs = all.where((c) => c['is_request'] == true).toList();
        final arch = all.where((c) => c['archived_at'] != null && c['is_request'] != true).toList();
        final list = all.where((c) => c['is_request'] != true && c['archived_at'] == null).toList();
        final searching = _q.text.trim().isNotEmpty;
        final empty = _chats != null && list.isEmpty;
        final nn = store.unreadNotes;
        void go(Widget w) => Navigator.of(context).push(MaterialPageRoute(builder: (_) => w)).then((_) => _load());
        // Wie bei Insta: oben Titel + ein klarer Knopf, darunter Suche, dann die Liste. Extras nur, wenn es etwas gibt.
        return SafeArea(
          bottom: false,
          child: RefreshIndicator(
            color: C.accent,
            backgroundColor: C.surface,
            onRefresh: () async {
              await _load();
              await store.loadInbox();
            },
            child: ListView(
              padding: const EdgeInsets.fromLTRB(18, 18, 18, 48),
              children: [
                Row(children: [
                  Expanded(
                    child: Semantics(
                      header: true,
                      child: Text(
                        (store.profile?['handle'] as String?) ?? mt('chats'),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: body(22, weight: FontWeight.w800),
                      ),
                    ),
                  ),
                  if (store.user != null)
                    IconButton(
                      tooltip: mt('new'),
                      icon: const Icon(Icons.edit_outlined, size: 26),
                      onPressed: () => go(const NewMessageScreen()),
                    ),
                ]),
                if (store.user == null) ...[
                  const SizedBox(height: 20),
                  EmptyBox(t('com_login')),
                  const SizedBox(height: 12),
                  RsButton(t('login'), primary: true, onTap: () => tabIndex.value = 4),
                ] else ...[
                  const SizedBox(height: 16),
                  TextField(
                    controller: _q,
                    onChanged: _search,
                    style: body(15.5),
                    cursorColor: C.accent,
                    textInputAction: TextInputAction.search,
                    decoration: InputDecoration(
                      hintText: mt('search'),
                      filled: true,
                      fillColor: _igOther,
                      isDense: true,
                      contentPadding: const EdgeInsets.symmetric(vertical: 12),
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
                      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
                      focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: C.line2)),
                      prefixIcon: const Icon(Icons.search, color: C.muted),
                      suffixIcon: searching
                          ? IconButton(
                              tooltip: mt('cancel'),
                              icon: const Icon(Icons.close, color: C.muted),
                              onPressed: () {
                                _q.clear();
                                _search('');
                              })
                          : null,
                    ),
                  ),
                  if (searching)
                    ..._results()
                  else ...[
                    _crewRow(go),
                    Padding(
                      padding: const EdgeInsets.only(top: 8, bottom: 2),
                      child: Row(children: [
                        Expanded(child: Text(mt('msgs_h'), style: body(16, weight: FontWeight.w800))),
                        TextButton(
                          onPressed: () => go(const ChatListScreen(mode: 'requests')),
                          child: Text(reqs.isNotEmpty ? mt('req_n', {'n': reqs.length}) : mt('req'),
                              style: body(15, color: reqs.isNotEmpty ? C.accent : C.muted, weight: FontWeight.w600)),
                        ),
                      ]),
                    ),
                    if (nn > 0) _lineLink('${t('inbox_t')} ($nn)', true, () => go(const InboxScreen())),
                    if (_chats == null) const Padding(padding: EdgeInsets.all(20), child: Center(child: CircularProgressIndicator())),
                    if (empty) ..._empty(),
                    if (!_hintSeen && list.isNotEmpty && v36 == true)
                      Container(
                        margin: const EdgeInsets.only(top: 10, bottom: 2),
                        padding: const EdgeInsets.fromLTRB(12, 8, 4, 8),
                        decoration: BoxDecoration(color: _igOther, borderRadius: BorderRadius.circular(12)),
                        child: Row(children: [
                          Expanded(child: Text(mt('hint'), style: body(13.5, color: C.muted))),
                          TextButton(
                            onPressed: () {
                              setState(() => _hintSeen = true);
                              SharedPreferences.getInstance().then((p) => p.setBool('hint_chat', true)).catchError((_) => false);
                            },
                            child: Text(mt('hint_ok'), style: body(13.5, weight: FontWeight.w700)),
                          ),
                        ]),
                      ),
                    for (final c in list) ChatTile(c, onBack: _load),
                    if (arch.isNotEmpty) _lineLink(mt('arch_n', {'n': arch.length}), false, () => go(const ChatListScreen(mode: 'archive'))),
                    if (nn == 0) _lineLink(t('inbox_t'), false, () => go(const InboxScreen())),
                    if (widget.footer != null) widget.footer!,
                  ],
                ],
              ],
            ),
          ),
        );
      },
    );
  }
}

class _PersonRow extends StatelessWidget {
  final Map<String, dynamic> p;
  const _PersonRow(this.p);
  @override
  Widget build(BuildContext context) {
    final id = p['id'] as String;
    final name = personName(p);
    final st = actText(id);
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(children: [
        InkWell(onTap: () => openPerson(context, id), child: AvatarDot(name, size: 44, uid: id, url: p['avatar_url'] as String?)),
        const SizedBox(width: 12),
        Expanded(
          child: InkWell(
            onTap: () => openPerson(context, id),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('$name${p['verified'] == true ? ' ✓' : ''}', style: body(15, weight: FontWeight.w700)),
              Text([if (st.isNotEmpty) st, '@${p['handle'] ?? ''}'].join(' · '), style: body(13, color: C.muted)),
            ]),
          ),
        ),
        RsButton(t('write_dm'), small: true, onTap: () => openChat(context, id, name)),
      ]),
    );
  }
}

/// Anfragen oder Archiv.
class ChatListScreen extends StatefulWidget {
  final String mode; // requests | archive
  const ChatListScreen({super.key, required this.mode});
  @override
  State<ChatListScreen> createState() => _ChatListScreenState();
}

class _ChatListScreenState extends State<ChatListScreen> {
  List<Map<String, dynamic>>? _chats;

  @override
  void initState() {
    super.initState();
    inboxTick.addListener(_load);
    _load();
  }

  @override
  void dispose() {
    inboxTick.removeListener(_load);
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final r = await fetchInbox();
      if (mounted) setState(() => _chats = r);
    } catch (_) {
      if (mounted) setState(() => _chats ??= []);
    }
  }

  @override
  Widget build(BuildContext context) {
    final req = widget.mode == 'requests';
    final list = (_chats ?? [])
        .where((c) => req ? c['is_request'] == true : (c['archived_at'] != null && c['is_request'] != true))
        .toList();
    return Scaffold(
      appBar: AppBar(title: Text(mt(req ? 'req_t' : 'arch').toUpperCase(), style: display(20))),
      body: ListView(padding: const EdgeInsets.fromLTRB(18, 8, 18, 40), children: [
        if (req) Text(mt('req_sub'), style: body(14, color: C.muted)),
        const SizedBox(height: 8),
        if (_chats == null) const Padding(padding: EdgeInsets.all(20), child: Center(child: CircularProgressIndicator())),
        if (_chats != null && list.isEmpty) EmptyBox(mt(req ? 'req_none' : 'arch_none')),
        for (final c in list) ChatTile(c, onBack: _load),
      ]),
    );
  }
}

/// Neue Nachricht: Leute suchen, Vorschläge = Leute, denen du folgst.
class NewMessageScreen extends StatefulWidget {
  const NewMessageScreen({super.key});
  @override
  State<NewMessageScreen> createState() => _NewMessageScreenState();
}

class _NewMessageScreenState extends State<NewMessageScreen> {
  final _q = TextEditingController();
  Timer? _deb;
  List<Map<String, dynamic>>? _res;

  @override
  void dispose() {
    _deb?.cancel();
    _q.dispose();
    super.dispose();
  }

  void _search(String v) {
    _deb?.cancel();
    final s = v.trim().replaceAll(RegExp(r'^@'), '').replaceAll(RegExp(r'''[%_,()*\\:."'`]'''), '');
    if (s.length < 2) {
      setState(() => _res = null);
      return;
    }
    _deb = Timer(const Duration(milliseconds: 300), () async {
      try {
        final p = await sb
            .from('profiles')
            .select('id,handle,display_name,avatar_url,verified,city')
            .or('handle.ilike.%$s%,display_name.ilike.%$s%')
            .neq('id', myId!)
            .order('verified', ascending: false)
            .limit(20);
        if (mounted && _q.text == v) setState(() => _res = List<Map<String, dynamic>>.from(p));
      } catch (_) {}
    });
  }

  @override
  Widget build(BuildContext context) {
    final sugg = store.following.entries.map((e) => {...e.value, 'id': e.key}).toList();
    return Scaffold(
      appBar: AppBar(title: Text(mt('new').toUpperCase(), style: display(20))),
      body: ListView(padding: const EdgeInsets.fromLTRB(18, 8, 18, 40), children: [
        TextField(
          controller: _q,
          autofocus: true,
          onChanged: _search,
          style: body(15.5),
          cursorColor: C.accent,
          decoration: InputDecoration(hintText: mt('find_ph'), prefixIcon: const Icon(Icons.search, color: C.muted)),
        ),
        const SizedBox(height: 10),
        if (_res != null) ...[
          if (_res!.isEmpty) EmptyBox(mt('find_none')),
          for (final p in _res!) _PersonRow(p),
        ] else ...[
          Section(1, mt('sugg')),
          if (sugg.isEmpty) EmptyBox(t('no_chats')),
          for (final p in sugg) _PersonRow(p),
        ],
      ]),
    );
  }
}

// ---------------------------------------------------------------- Chat

class ChatScreen extends StatefulWidget {
  final int conversationId;
  final String? otherId; // null in einer Gruppe
  final String otherName; // Person oder Gruppenname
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

class _ChatScreenState extends State<ChatScreen> with WidgetsBindingObserver {
  List<Map<String, dynamic>> _msgs = [];
  final List<Map<String, dynamic>> _pend = []; // eben gesendet, noch nicht vom Server zurück
  List<Map<String, dynamic>> _mem = [];
  Map<int, List<Map<String, dynamic>>> _reac = {};
  final Map<int, Map<String, dynamic>> _extra = {}; // zitierte Nachrichten außerhalb der geladenen
  Map<String, dynamic>? _row; // Zeile aus dem Postfach (Anfrage, stumm, angepinnt)
  final _ctrl = TextEditingController();
  final _focus = FocusNode();
  final _scroll = ScrollController();
  final Map<int, GlobalKey> _keys = {};
  Timer? _poll, _loadDeb;
  RealtimeChannel? _rt, _typ;
  final Map<String, (String, DateTime)> _typing = {};
  Timer? _typTimer;
  DateTime _typSent = DateTime(2000);
  bool _sending = false, _loaded = false;
  String _sig = '';
  Map<String, dynamic>? _reply, _edit;
  int? _hl;
  // Sprachnachricht aufnehmen
  rec.AudioRecorder? _recorder;
  DateTime? _recStart;
  Timer? _recTimer;
  // Spracheingabe (Diktieren)
  stt.SpeechToText? _stt;
  bool _dict = false;
  String _dictBase = '';
  static const _emojis = ['❤️', '🔥', '😂', '😮', '🙌', '👍'];

  int get _cid => widget.conversationId;
  bool get _isReq => _row?['is_request'] == true;
  Map<String, dynamic>? get _mine => _mem.where((m) => m['profile_id'] == myId).firstOrNull;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _ctrl.addListener(_onType);
    _start();
  }

  Future<void> _start() async {
    await _loadRow();
    await _load();
    if (!mounted) return;
    try {
      _rt = sb
          .channel('rs-chat-$_cid-${DateTime.now().millisecondsSinceEpoch}')
          .onPostgresChanges(
              event: PostgresChangeEvent.all,
              schema: 'public',
              table: 'messages',
              filter: PostgresChangeFilter(type: PostgresChangeFilterType.eq, column: 'conversation_id', value: _cid),
              callback: (_) => _loadSoon())
          .subscribe();
    } catch (e) {
      debugPrint('chat realtime failed: $e');
    }
    if (v36 == true) {
      try {
        _typ = sb
            .channel('chat:$_cid', opts: const RealtimeChannelConfig(private: true))
            .onBroadcast(
                event: 'typing',
                callback: (p) {
                  final u = p['u'] as String?;
                  if (u == null || u == myId || !mounted) return;
                  setState(() {
                    if (p['stop'] == true) {
                      _typing.remove(u);
                    } else {
                      _typing[u] = ('${p['n'] ?? ''}', DateTime.now().add(const Duration(seconds: 5)));
                    }
                  });
                  _typTimer?.cancel();
                  _typTimer = Timer(const Duration(milliseconds: 5200), () {
                    if (mounted) setState(() {});
                  });
                })
            .subscribe();
      } catch (e) {
        debugPrint('typing channel failed: $e');
      }
    }
    _poll = Timer.periodic(Duration(seconds: _rt != null ? 15 : 5), (_) => _load());
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState s) {
    if (s == AppLifecycleState.resumed) _load();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _sendTyping(stop: true);
    _poll?.cancel();
    _loadDeb?.cancel();
    _typTimer?.cancel();
    _recTimer?.cancel();
    final r = _recorder;
    _recorder = null;
    if (r != null) {
      r.stop().then((f) {
        if (f != null) File(f).delete().catchError((_) => File(f));
      }).catchError((_) => null).whenComplete(r.dispose);
    }
    _stt?.stop();
    _VoicePlayer.stop();
    if (_rt != null) sb.removeChannel(_rt!);
    if (_typ != null) sb.removeChannel(_typ!);
    _ctrl.dispose();
    _focus.dispose();
    _scroll.dispose();
    store.loadInbox();
    inboxTick.value++;
    super.dispose();
  }

  void _loadSoon() {
    _loadDeb?.cancel();
    _loadDeb = Timer(const Duration(milliseconds: 250), _load);
  }

  void _onType() {
    setState(() {}); // Herz <-> Senden
    if (_ctrl.text.trim().isNotEmpty && _edit == null) _sendTyping();
  }

  void _sendTyping({bool stop = false}) {
    final ch = _typ;
    if (ch == null) return;
    final now = DateTime.now();
    if (!stop && now.difference(_typSent).inMilliseconds < 2500) return;
    if (stop && _typSent.year == 2000) return;
    _typSent = stop ? DateTime(2000) : now;
    ch
        .sendBroadcastMessage(event: 'typing', payload: {
          'u': myId,
          'n': (store.profile?['display_name'] as String?) ?? '',
          'stop': stop,
        })
        .then((_) {}, onError: (_) {});
  }

  List<String> get _typingNames {
    final now = DateTime.now();
    return [
      for (final e in _typing.entries)
        if (e.value.$2.isAfter(now)) e.value.$1.isEmpty ? '…' : e.value.$1
    ];
  }

  Future<void> _loadRow() async {
    try {
      final r = await fetchInbox();
      final row = r.where((c) => (c['conversation_id'] as num).toInt() == _cid).firstOrNull;
      if (mounted) setState(() => _row = row);
      if (widget.otherId != null) loadActivity([widget.otherId], force: true);
    } catch (_) {}
  }

  String get _msgCols => v36 == true
      ? 'id,sender,body,created_at,kind,media_path,media_meta,reply_to,edited_at,deleted_at,forwarded,profiles!messages_sender_fkey(display_name,avatar_url,handle)'
      : 'id,sender,body,created_at,profiles!messages_sender_fkey(display_name,avatar_url,handle)';
  String get _memCols => v36 == true
      ? 'profile_id,last_read_at,seen_at,muted_until,pinned_at,archived_at,cleared_at,accepted_at,profiles(id,handle,display_name,avatar_url,verified)'
      : 'profile_id,last_read_at,profiles(id,handle,display_name,avatar_url,verified)';

  void _toEnd() => WidgetsBinding.instance.addPostFrameCallback((_) {
        if (_scroll.hasClients) _scroll.jumpTo(_scroll.position.maxScrollExtent);
      });

  Future<void> _load() async {
    try {
      final r = await sb.from('messages').select(_msgCols).eq('conversation_id', _cid).order('created_at', ascending: false).limit(300);
      var msgs = List<Map<String, dynamic>>.from(r).reversed.toList();
      List<Map<String, dynamic>> mem = [];
      try {
        mem = List<Map<String, dynamic>>.from(await sb.from('conversation_members').select(_memCols).eq('conversation_id', _cid));
      } catch (_) {}
      final mine = mem.where((m) => m['profile_id'] == myId).firstOrNull;
      if (mine?['cleared_at'] != null) {
        final ca = DateTime.parse(mine!['cleared_at'] as String);
        msgs = msgs.where((m) => DateTime.parse(m['created_at'] as String).isAfter(ca)).toList();
      }
      final reac = <int, List<Map<String, dynamic>>>{};
      final ids = msgs.skip(msgs.length > 150 ? msgs.length - 150 : 0).where((m) => m['deleted_at'] == null).map((m) => m['id']).toList();
      if (ids.isNotEmpty) {
        try {
          final rr = await sb.from('message_reactions').select('message_id,profile_id,emoji').inFilter('message_id', ids);
          for (final x in rr) {
            (reac[(x['message_id'] as num).toInt()] ??= []).add(Map<String, dynamic>.from(x));
          }
        } catch (_) {}
      }
      final have = {for (final m in msgs) (m['id'] as num).toInt()};
      final missing = msgs
          .map((m) => (m['reply_to'] as num?)?.toInt())
          .whereType<int>()
          .where((x) => !have.contains(x) && !_extra.containsKey(x))
          .toSet()
          .take(40)
          .toList();
      if (missing.isNotEmpty) {
        try {
          for (final m in await sb.from('messages').select(_msgCols).inFilter('id', missing)) {
            _extra[(m['id'] as num).toInt()] = Map<String, dynamic>.from(m);
          }
        } catch (_) {}
      }
      final paths = [...msgs, ..._extra.values]
          .where((m) => m['media_path'] != null && m['deleted_at'] == null)
          .map((m) => m['media_path'] as String);
      final gotUrls = await ensureUrls(paths);
      if (!mounted) return;
      final sig = '${msgs.length}:${msgs.isEmpty ? 0 : msgs.last['id']}:$reac:'
          '${mem.map((m) => '${m['profile_id']}${m['last_read_at']}${m['seen_at']}').join(',')}:'
          '${msgs.map((m) => '${m['edited_at'] ?? ''}${m['deleted_at'] ?? ''}').join()}';
      if (sig == _sig && _loaded && !gotUrls) return;
      final grew = msgs.length != _msgs.length;
      final atEnd = !_scroll.hasClients || _scroll.position.maxScrollExtent - _scroll.offset < 160;
      setState(() {
        _msgs = msgs;
        _mem = mem;
        _reac = reac;
        _sig = sig;
        _loaded = true;
      });
      if (grew && (atEnd || !_loaded)) _toEnd();
      _markRead();
    } catch (e) {
      debugPrint('messages failed: $e');
      if (mounted && !_loaded) setState(() => _loaded = true);
    }
  }

  void _markRead() {
    final lastIn = _msgs.lastWhere((m) => m['sender'] != myId, orElse: () => <String, dynamic>{});
    if (lastIn.isEmpty) return;
    final li = DateTime.parse(lastIn['created_at'] as String);
    final mine = _mine;
    final now = DateTime.now().toUtc().toIso8601String();
    final patch = <String, dynamic>{};
    final lr = mine?['last_read_at'] as String?;
    if (lr == null || li.isAfter(DateTime.parse(lr))) patch['last_read_at'] = now;
    final sa = mine?['seen_at'] as String?;
    if (v36 == true && store.setting('read_receipts') && !_isReq && (sa == null || li.isAfter(DateTime.parse(sa)))) {
      patch['seen_at'] = now;
    }
    if (patch.isEmpty) return;
    mine?.addAll(patch);
    sb.from('conversation_members').update(patch).eq('conversation_id', _cid).eq('profile_id', myId!).then((_) {}, onError: (_) {});
  }

  Map<String, dynamic>? _find(int id) =>
      _msgs.where((m) => (m['id'] as num).toInt() == id).firstOrNull ?? _extra[id];

  Future<void> _send([String? text]) async {
    final b = (text ?? _ctrl.text).trim();
    if (b.isEmpty || _sending) return;
    if (_edit != null && text == null) return _saveEdit(b);
    if (text == null) _ctrl.clear();
    _sendTyping(stop: true);
    final reply = v36 == true ? _reply : null;
    final tmp = {
      'id': -DateTime.now().microsecondsSinceEpoch,
      'tmp': true,
      'sender': myId,
      'body': b,
      'reply_to': reply?['id'],
      'created_at': DateTime.now().toUtc().toIso8601String()
    };
    setState(() {
      _sending = true;
      _reply = null;
      _pend.add(tmp);
    });
    _toEnd();
    try {
      await sb.from('messages').insert({
        'conversation_id': _cid,
        'sender': myId,
        'body': b.length > 2000 ? b.substring(0, 2000) : b,
        if (reply != null) 'reply_to': reply['id'],
      });
      HapticFeedback.selectionClick();
      _pend.remove(tmp);
      _sig = '';
      await _load();
      _toEnd();
    } catch (e) {
      debugPrint('send failed: $e');
      if (mounted) {
        setState(() => _pend.remove(tmp));
        if (text == null) _ctrl.text = b;
        showErr(context);
      }
    }
    if (mounted) setState(() => _sending = false);
  }

  Future<void> _saveEdit(String b) async {
    final m = _edit!;
    setState(() {
      m['body'] = b;
      m['edited_at'] = DateTime.now().toUtc().toIso8601String();
      _edit = null;
    });
    _ctrl.clear();
    try {
      await sb.rpc('edit_message', params: {'p_id': (m['id'] as num).toInt(), 'p_body': b});
    } catch (e) {
      debugPrint('edit failed: $e');
      if (mounted) showErr(context);
    }
    _sig = '';
    _load();
  }

  Future<void> _pickImage([String? source]) async {
    if (v36 != true || _sending) return;
    final src = source ??
        await showSheet(context, items: [
          SheetItem('cam', Icons.photo_camera_outlined, mt('img_cam')),
          SheetItem('gal', Icons.photo_library_outlined, mt('img_gal')),
        ]);
    if (src == null) return;
    XFile? f;
    try {
      f = await ImagePicker().pickImage(
          source: src == 'cam' ? ImageSource.camera : ImageSource.gallery, maxWidth: 1600, maxHeight: 1600, imageQuality: 82);
    } catch (e) {
      debugPrint('pick failed: $e');
      if (mounted) toast(context, mt('img_err'));
      return;
    }
    if (f == null) return;
    final img = await _prepareImage(await f.readAsBytes());
    if (img == null || img.bytes.length > 8 * 1024 * 1024) {
      if (mounted) toast(context, mt('img_err'));
      return;
    }
    final path = _mediaPath(_cid, img.ext);
    _localMedia[path] = img.bytes;
    final reply = _reply;
    final tmp = {
      'id': -DateTime.now().microsecondsSinceEpoch,
      'tmp': true,
      'sender': myId,
      'kind': 'image',
      'body': '📷',
      'media_path': path,
      'media_meta': {'w': img.w, 'h': img.h},
      'created_at': DateTime.now().toUtc().toIso8601String()
    };
    setState(() {
      _sending = true;
      _reply = null;
      _pend.add(tmp);
    });
    _toEnd();
    try {
      await sb.storage.from('chat-media').uploadBinary(path, img.bytes,
          fileOptions: FileOptions(contentType: img.type, cacheControl: '3600', upsert: false));
      await sb.from('messages').insert({
        'conversation_id': _cid,
        'sender': myId,
        'body': '📷',
        'kind': 'image',
        'media_path': path,
        'media_meta': {'w': img.w, 'h': img.h},
        if (reply != null) 'reply_to': reply['id'],
      });
      HapticFeedback.selectionClick();
      _pend.remove(tmp);
      _sig = '';
      await _load();
      _toEnd();
    } catch (e) {
      debugPrint('image send failed: $e');
      if (mounted) {
        setState(() => _pend.remove(tmp));
        toast(context, mt('img_err'));
      }
    }
    if (mounted) setState(() => _sending = false);
  }

  // ------------------------------------------------ Sprachnachricht (wie Instagram: Mülleimer, Welle, Zeit, Senden)
  Future<void> _startRec() async {
    if (v36 != true || _sending || _recorder != null) return;
    if (_dict) await _stopDict();
    final r = rec.AudioRecorder();
    try {
      if (!await r.hasPermission()) {
        r.dispose();
        if (mounted) toast(context, mt('mic_no'));
        return;
      }
      final dir = await getTemporaryDirectory();
      final file = '${dir.path}/rs_voice_${DateTime.now().millisecondsSinceEpoch}.m4a';
      await r.start(const rec.RecordConfig(encoder: rec.AudioEncoder.aacLc, bitRate: 64000, sampleRate: 44100, numChannels: 1),
          path: file);
    } catch (e) {
      debugPrint('record start failed: $e');
      r.dispose();
      if (mounted) toast(context, mt('mic_no'));
      return;
    }
    if (!mounted) {
      r.stop().whenComplete(r.dispose);
      return;
    }
    HapticFeedback.mediumImpact();
    _VoicePlayer.stop();
    setState(() {
      _recorder = r;
      _recStart = DateTime.now();
    });
    _recTimer = Timer.periodic(const Duration(milliseconds: 250), (_) {
      if (!mounted || _recStart == null) return;
      if (DateTime.now().difference(_recStart!).inSeconds >= 120) {
        _stopRec(true);
      } else {
        setState(() {});
      }
    });
  }

  Future<void> _stopRec(bool send) async {
    final r = _recorder, t0 = _recStart;
    if (r == null || t0 == null) return;
    _recTimer?.cancel();
    setState(() {
      _recorder = null;
      _recStart = null;
    });
    String? file;
    try {
      file = await r.stop();
    } catch (e) {
      debugPrint('record stop failed: $e');
    }
    r.dispose();
    final ms = DateTime.now().difference(t0).inMilliseconds;
    if (file == null) return;
    final f = File(file);
    if (!send || ms < 700) {
      f.delete().catchError((_) => f);
      return;
    }
    Uint8List bytes;
    try {
      bytes = await f.readAsBytes();
    } catch (e) {
      debugPrint('record read failed: $e');
      if (mounted) toast(context, mt('rec_err'));
      return;
    } finally {
      f.delete().catchError((_) => f);
    }
    if (bytes.length > 8 * 1024 * 1024 || bytes.isEmpty) {
      if (mounted) toast(context, mt('rec_err'));
      return;
    }
    await _sendVoice(bytes, math.max(1, math.min(120, (ms / 1000).round())));
  }

  Future<void> _sendVoice(Uint8List bytes, int dur) async {
    final path = _mediaPath(_cid, 'm4a');
    final reply = _reply;
    final tmp = {
      'id': -DateTime.now().microsecondsSinceEpoch,
      'tmp': true,
      'sender': myId,
      'kind': 'voice',
      'body': '🎤',
      'media_path': path,
      'media_meta': {'dur': dur},
      'created_at': DateTime.now().toUtc().toIso8601String()
    };
    setState(() {
      _sending = true;
      _reply = null;
      _pend.add(tmp);
    });
    _toEnd();
    try {
      await sb.storage.from('chat-media').uploadBinary(path, bytes,
          fileOptions: FileOptions(contentType: 'audio/mp4', cacheControl: '3600', upsert: false));
      await sb.from('messages').insert({
        'conversation_id': _cid,
        'sender': myId,
        'body': '🎤',
        'kind': 'voice',
        'media_path': path,
        'media_meta': {'dur': dur},
        if (reply != null) 'reply_to': reply['id'],
      });
      HapticFeedback.selectionClick();
      _pend.remove(tmp);
      _sig = '';
      await _load();
      _toEnd();
    } catch (e) {
      debugPrint('voice send failed: $e');
      if (mounted) {
        setState(() => _pend.remove(tmp));
        toast(context, mt('rec_err'));
      }
    }
    if (mounted) setState(() => _sending = false);
  }

  // ------------------------------------------------ Spracheingabe: Spracherkennung des Handys schreibt ins Textfeld
  Future<void> _toggleDict() async {
    if (_dict) return _stopDict();
    final s = _stt ??= stt.SpeechToText();
    bool ok = false;
    try {
      ok = await s.initialize(
        onStatus: (st) {
          if ((st == 'done' || st == 'notListening') && mounted && _dict) setState(() => _dict = false);
        },
        onError: (_) {
          if (mounted && _dict) setState(() => _dict = false);
        },
      );
    } catch (e) {
      debugPrint('speech init failed: $e');
    }
    if (!mounted) return;
    if (!ok) {
      toast(context, mt('dict_no'));
      return;
    }
    final prefs = await SharedPreferences.getInstance();
    if (prefs.getBool('dict_ok') != true) {
      await prefs.setBool('dict_ok', true);
      if (mounted) toast(context, mt('dict_note'));
    }
    _dictBase = _ctrl.text.trim();
    setState(() => _dict = true);
    try {
      await s.listen(
        onResult: (r) {
          final w = r.recognizedWords.trim();
          var txt = _dictBase.isEmpty ? w : (w.isEmpty ? _dictBase : '$_dictBase $w');
          if (txt.length > 2000) txt = txt.substring(0, 2000);
          _ctrl.value = TextEditingValue(text: txt, selection: TextSelection.collapsed(offset: txt.length));
        },
        localeId: appLang == 'de' ? 'de_DE' : 'en_US',
        listenFor: const Duration(minutes: 1),
        pauseFor: const Duration(seconds: 4),
      );
    } catch (e) {
      debugPrint('speech listen failed: $e');
      if (mounted) setState(() => _dict = false);
    }
  }

  Future<void> _stopDict() async {
    try {
      await _stt?.stop();
    } catch (_) {}
    if (mounted) setState(() => _dict = false);
  }

  /// Ein Emoji pro Person und Nachricht, nochmal dasselbe nimmt es weg.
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

  bool _canEdit(Map<String, dynamic> m) =>
      v36 == true &&
      m['sender'] == myId &&
      (m['kind'] ?? 'text') == 'text' &&
      m['deleted_at'] == null &&
      !('${m['body']}'.trim().startsWith('[[')) &&
      DateTime.now().difference(DateTime.parse(m['created_at'] as String)).inMinutes < 15;

  void _setReply(Map<String, dynamic> m) {
    if (v36 != true || _isReq || m['tmp'] == true || m['deleted_at'] != null) return;
    setState(() {
      _reply = m;
      _edit = null;
    });
    _focus.requestFocus();
  }

  Future<void> _msgMenu(Map<String, dynamic> m) async {
    if (m['tmp'] == true || m['deleted_at'] != null) return;
    final me = m['sender'] == myId;
    final mid = (m['id'] as num).toInt();
    final isText = (m['kind'] ?? 'text') == 'text';
    final b = DateTime.parse(m['created_at'] as String);
    final pick = await showSheet(
      context,
      title: _sep(b, withTime: true),
      head: Padding(
        padding: const EdgeInsets.fromLTRB(8, 4, 8, 6),
        child: Row(mainAxisAlignment: MainAxisAlignment.spaceEvenly, children: [
          for (final e in _emojis)
            Semantics(
              button: true,
              label: e,
              child: InkWell(
                onTap: () => Navigator.pop(context, 'emo:$e'),
                child: Padding(padding: const EdgeInsets.all(8), child: Text(e, style: const TextStyle(fontSize: 28))),
              ),
            ),
        ]),
      ),
      items: [
        if (v36 == true && !_isReq) SheetItem('reply', Icons.reply, mt('reply')),
        if (isText) SheetItem('copy', Icons.copy, mt('copy')),
        if (v36 == true || isText) SheetItem('fwd', Icons.forward, mt('fwd')),
        if (_canEdit(m)) SheetItem('edit', Icons.edit_outlined, mt('edit')),
        if (me && v36 == true) SheetItem('unsend', Icons.undo, mt('unsend'), danger: true),
        if (!me) SheetItem('report', Icons.flag_outlined, mt('report'), danger: true),
      ],
    );
    if (pick == null || !mounted) return;
    if (pick.startsWith('emo:')) {
      _react(mid, pick.substring(4));
    } else if (pick == 'reply') {
      _setReply(m);
    } else if (pick == 'copy') {
      await Clipboard.setData(ClipboardData(text: m['body'] as String? ?? ''));
      if (mounted) toast(context, mt('copied'));
    } else if (pick == 'fwd') {
      _forward(m);
    } else if (pick == 'edit') {
      setState(() {
        _edit = m;
        _reply = null;
        _ctrl.text = m['body'] as String? ?? '';
      });
      _focus.requestFocus();
    } else if (pick == 'unsend') {
      if (!await confirmBox(context, mt('unsend_q'), mt('unsend'))) return;
      try {
        final old = await sb.rpc('unsend_message', params: {'p_id': mid});
        if (old is String && old.isNotEmpty) {
          sb.storage.from('chat-media').remove([old]).then((_) {}, onError: (_) {});
        }
      } catch (e) {
        debugPrint('unsend failed: $e');
        if (mounted) showErr(context);
      }
      _sig = '';
      _load();
    } else if (pick == 'report') {
      await reportContent(context, kind: 'message', targetUser: m['sender'] as String?, refId: mid, snippet: m['body'] as String?);
    }
  }

  Future<void> _forward(Map<String, dynamic> src) async {
    List<Map<String, dynamic>> chats = [];
    try {
      chats = (await fetchInbox()).where((c) => c['is_request'] != true).toList();
    } catch (_) {}
    if (!mounted) return;
    final done = <int>{};
    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: C.surface,
      shape: const Border(top: BorderSide(color: C.accent, width: 2)),
      builder: (c) => StatefulBuilder(
        builder: (c, setS) => SafeArea(
          child: ConstrainedBox(
            constraints: BoxConstraints(maxHeight: MediaQuery.of(c).size.height * 0.75),
            child: ListView(shrinkWrap: true, padding: const EdgeInsets.all(18), children: [
              Text(mt('fwd_t').toUpperCase(), style: display(20)),
              const SizedBox(height: 10),
              for (final ch in chats)
                Padding(
                  padding: const EdgeInsets.symmetric(vertical: 6),
                  child: Row(children: [
                    chatAvatar(ch, size: 44),
                    const SizedBox(width: 12),
                    Expanded(child: Text(chatName(ch), maxLines: 1, overflow: TextOverflow.ellipsis, style: body(15.5))),
                    done.contains(ch['conversation_id'])
                        ? RsButton('✓ ${mt('sent')}', small: true, active: true)
                        : RsButton(t('send'), small: true, primary: true, onTap: () async {
                            final to = (ch['conversation_id'] as num).toInt();
                            try {
                              final kind = src['kind'] as String? ?? 'text';
                              final mp = src['media_path'] as String?;
                              if ((kind == 'image' || kind == 'voice') && mp != null) {
                                final ext = mp.split('.').last;
                                final dest = _mediaPath(to, ext.length > 4 ? 'jpg' : ext);
                                await sb.storage.from('chat-media').copy(mp, dest);
                                await sb.from('messages').insert({
                                  'conversation_id': to,
                                  'sender': myId,
                                  'body': src['body'],
                                  'kind': kind,
                                  'media_path': dest,
                                  'media_meta': src['media_meta'],
                                  'forwarded': true,
                                });
                              } else {
                                await sb.from('messages').insert({
                                  'conversation_id': to,
                                  'sender': myId,
                                  'body': src['body'],
                                  if (v36 == true) 'forwarded': true,
                                });
                              }
                              HapticFeedback.selectionClick();
                              setS(() => done.add(to));
                            } catch (e) {
                              debugPrint('forward failed: $e');
                              if (c.mounted) showErr(c);
                            }
                          }),
                  ]),
                ),
            ]),
          ),
        ),
      ),
    );
    if (done.contains(_cid)) {
      _sig = '';
      _load();
    }
  }

  /// Sticker-Fach (wie im Web) mit Events zum Teilen.
  void _tray() {
    final evs = store.visibleEvents.where((e) => store.going.contains(e.id) || store.saved.contains(e.id)).take(20).toList();
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: const Color(0xFF1F1F23),
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (ctx) => DefaultTabController(
        length: giphyKey.isEmpty ? 2 : 3,
        child: SafeArea(
          child: SizedBox(
            height: MediaQuery.of(ctx).size.height * 0.5,
            child: Column(children: [
              TabBar(
                indicatorColor: C.accent,
                labelColor: C.text,
                unselectedLabelColor: C.muted,
                tabs: [Tab(text: t('stk_t')), if (giphyKey.isNotEmpty) Tab(text: mt('gif_t')), Tab(text: mt('events'))],
              ),
              Expanded(
                child: TabBarView(children: [
                  SingleChildScrollView(
                    padding: const EdgeInsets.all(12),
                    child: Wrap(spacing: 4, runSpacing: 4, alignment: WrapAlignment.center, children: [
                      for (final k in stickerKeys)
                        InkWell(
                          onTap: () {
                            Navigator.pop(ctx);
                            _send('[[sticker:$k]]');
                          },
                          child: Padding(padding: const EdgeInsets.all(4), child: StickerChip(k, size: 17)),
                        ),
                    ]),
                  ),
                  if (giphyKey.isNotEmpty)
                    _GifPicker(onPick: (id) {
                      Navigator.pop(ctx);
                      _send('[[gif:$id]]');
                    }),
                  evs.isEmpty
                      ? Padding(padding: const EdgeInsets.all(18), child: Text(mt('ev_none'), style: body(14, color: C.muted)))
                      : ListView(padding: const EdgeInsets.all(12), children: [
                          for (final e in evs)
                            ListTile(
                              contentPadding: EdgeInsets.zero,
                              leading: EventTile(e, size: 44),
                              title: Text(e.title, maxLines: 1, overflow: TextOverflow.ellipsis, style: body(15, weight: FontWeight.w700)),
                              subtitle: Text(store.venues[e.venueId]?.name ?? '', style: body(13, color: C.muted)),
                              onTap: () {
                                Navigator.pop(ctx);
                                _send('[[event:${e.id}]]');
                              },
                            ),
                        ]),
                ]),
              ),
            ]),
          ),
        ),
      ),
    );
  }

  void _openEvent(int id) {
    final e = store.events.where((x) => x.id == id).firstOrNull;
    if (e != null) Navigator.of(context).push(MaterialPageRoute(builder: (_) => EventDetail(e)));
  }

  Future<void> _block() async {
    if (widget.otherId == null) return;
    if (!await confirmBox(context, t('block_q'), t('block'))) return;
    try {
      await sb.from('blocks').insert({'blocker': myId, 'blocked': widget.otherId});
      if (!mounted) return;
      toast(context, t('blocked'));
      inboxTick.value++;
      Navigator.of(context).pop();
    } catch (_) {
      if (mounted) showErr(context);
    }
  }

  Future<void> _info() async {
    final jump = await Navigator.of(context).push<int>(MaterialPageRoute(
        builder: (_) => ChatInfoScreen(
              cid: _cid,
              otherId: widget.otherId,
              name: widget.otherName,
              isGroup: widget.isGroup,
              eventId: widget.eventId,
              row: _row,
              msgs: _msgs,
              mem: _mem,
            )));
    if (!mounted) return;
    if (jump == -1) {
      Navigator.of(context).pop(); // gelöscht, verlassen oder blockiert
      return;
    }
    await _loadRow();
    _sig = '';
    await _load();
    if (jump != null) _jumpTo(jump);
  }

  void _jumpTo(int id) {
    final k = _keys[id];
    if (k?.currentContext == null) {
      toast(context, mt('quote_gone'));
      return;
    }
    Scrollable.ensureVisible(k!.currentContext!, alignment: 0.4, duration: const Duration(milliseconds: 250));
    setState(() => _hl = id);
    Timer(const Duration(milliseconds: 1600), () {
      if (mounted) setState(() => _hl = null);
    });
  }

  Map<String, dynamic>? get _other => widget.isGroup
      ? null
      : _mem.where((m) => m['profile_id'] != myId).map((m) => m['profiles'] as Map<String, dynamic>?).firstOrNull;

  String _sep(DateTime t0, {bool withTime = false}) {
    final b = berlin(t0);
    final d = dayKey(b), today = berlinToday();
    final day = d == today
        ? t('chat_today')
        : d == today.subtract(const Duration(days: 1))
            ? t('chat_yday')
            : '${fmtDow(b)}, ${b.day}. ${fmtMon(b)}${b.year != today.year ? ' ${b.year}' : ''}';
    return withTime ? '$day ${fmtTime(b)}' : day;
  }

  String _status() {
    final n = _typingNames;
    if (n.isNotEmpty) return widget.isGroup ? mt('typing_n', {'n': n.first}) : mt('typing');
    if (!widget.isGroup && widget.otherId != null) {
      final a = actText(widget.otherId);
      if (a.isNotEmpty) return a;
    }
    if (widget.isGroup) return t('members_n', {'n': _mem.isEmpty ? (_row?['members'] ?? 1) : _mem.length});
    final h = _other?['handle'] ?? _row?['other_handle'];
    return h != null ? '@$h' : '';
  }

  Widget _intro() {
    final o = _other;
    final url = o?['avatar_url'] as String? ?? (widget.otherId != null ? store.avatars[widget.otherId] : null);
    final handle = o?['handle'] as String?;
    final ev = widget.eventId == null ? null : store.events.where((x) => x.id == widget.eventId).firstOrNull;
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 26, 16, 18),
      margin: const EdgeInsets.only(bottom: 8),
      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
      child: Column(children: [
        ev != null ? EventTile(ev, size: 76) : Avatar(widget.otherName, size: 76, url: widget.isGroup ? null : url),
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

  Widget _reacts(int mid) {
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
                  color: C.bg, borderRadius: BorderRadius.circular(11), border: Border.all(color: mine == e.key ? C.accent : C.line2)),
              child: Text(e.value > 1 ? '${e.key} ${e.value}' : e.key, style: const TextStyle(fontSize: 13)),
            ),
          ),
      ]),
    );
  }

  String _snippet(Map<String, dynamic> m) {
    if (m['deleted_at'] != null) return mt('unsent');
    final k = m['kind'] as String?;
    if (k == 'image') return '📷 ${mt('img')}';
    if (k == 'voice') return '🎤 ${mt('voice')}';
    return msgPreview(m['body'] as String? ?? '');
  }

  String _who(Map<String, dynamic> m) =>
      m['sender'] == myId ? mt('you') : personName(m['profiles'] as Map<String, dynamic>?);

  Widget _quote(int id, bool me) {
    final q = _find(id);
    return InkWell(
      onTap: q == null ? null : () => _jumpTo(id),
      child: Container(
        margin: const EdgeInsets.only(bottom: 3),
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
        decoration: BoxDecoration(
          color: const Color(0x0AFFFFFF),
          border: Border(
            left: me ? BorderSide.none : const BorderSide(color: C.line2, width: 3),
            right: me ? const BorderSide(color: C.accent, width: 3) : BorderSide.none,
          ),
        ),
        child: Column(crossAxisAlignment: me ? CrossAxisAlignment.end : CrossAxisAlignment.start, children: [
          if (q != null) Text(_who(q), style: body(12, weight: FontWeight.w700)),
          Text(q == null ? mt('quote_gone') : _snippet(q), maxLines: 1, overflow: TextOverflow.ellipsis, style: body(13, color: C.muted)),
        ]),
      ),
    );
  }

  Widget _content(Map<String, dynamic> m, bool me, double maxW, {bool first = true, bool last = true}) {
    final radius = _igRadius(me, first, last);
    if (m['deleted_at'] != null) {
      return Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 9),
        decoration: BoxDecoration(border: Border.all(color: C.line2), borderRadius: BorderRadius.circular(22)),
        child: Text(mt('unsent'), style: body(14, color: C.muted).copyWith(fontStyle: FontStyle.italic)),
      );
    }
    final kind = m['kind'] as String? ?? 'text';
    if (kind == 'image') return _ChatImage(m, maxW: math.min(260, maxW));
    if (kind == 'voice') return _VoiceMsg(m, me: me, radius: radius);
    final b = m['body'] as String? ?? '';
    final bare = msgIsBare(b);
    return Container(
      padding: bare ? const EdgeInsets.symmetric(vertical: 2) : const EdgeInsets.symmetric(horizontal: 14, vertical: 9),
      decoration: bare
          ? null
          : BoxDecoration(color: me ? null : _igOther, gradient: me ? _igGrad : null, borderRadius: radius),
      child: MsgBody(b, me: me, onEvent: _openEvent),
    );
  }

  List<Widget> _bubbles(double w) {
    final out = <Widget>[_intro()];
    final ms = [..._msgs, ..._pend];
    final others = _mem.where((m) => m['profile_id'] != myId).toList();
    // „Gesehen“ unter der letzten eigenen Nachricht (mit 036 nur, wenn die andere Person Lesebestätigungen sendet)
    var seenTxt = '';
    final lastMine = ms.lastWhere((m) => m['sender'] == myId && m['tmp'] != true, orElse: () => <String, dynamic>{});
    if (lastMine.isNotEmpty && ms.isNotEmpty && identical(ms.last, lastMine) && others.isNotEmpty) {
      final at = DateTime.parse(lastMine['created_at'] as String);
      final key = v36 == true ? 'seen_at' : 'last_read_at';
      final n = others.where((m) => m[key] != null && !DateTime.parse(m[key] as String).isBefore(at)).length;
      seenTxt = n > 0 ? (widget.isGroup ? mt('seen_n', {'n': n}) : mt('seen')) : mt('sent');
    }
    for (var i = 0; i < ms.length; i++) {
      final m = ms[i];
      final tmp = m['tmp'] == true;
      final pv = i > 0 ? ms[i - 1] : null, nx = i < ms.length - 1 ? ms[i + 1] : null;
      final tt = DateTime.parse(m['created_at'] as String);
      final ptt = pv == null ? null : DateTime.parse(pv['created_at'] as String);
      final newDay = ptt == null || dayKey(berlin(ptt)) != dayKey(berlin(tt));
      final gapPrev = ptt == null ? 1 << 30 : tt.difference(ptt).inMinutes;
      final gapNext = nx == null ? 1 << 30 : DateTime.parse(nx['created_at'] as String).difference(tt).inMinutes;
      final first = newDay || gapPrev > 60 || pv!['sender'] != m['sender'] || gapPrev > 5;
      final lastG = gapNext > 60 || nx == null || nx['sender'] != m['sender'] || gapNext > 5;
      final me = m['sender'] == myId;
      final p = m['profiles'] as Map<String, dynamic>?;
      if (newDay) {
        out.add(_DaySep(_sep(tt)));
      } else if (gapPrev > 60) {
        out.add(Padding(
          padding: const EdgeInsets.only(top: 14, bottom: 4),
          child: Center(child: Text(fmtTime(berlin(tt)), style: body(12, color: C.muted, weight: FontWeight.w600))),
        ));
      }
      final mid = (m['id'] as num).toInt();
      final del = m['deleted_at'] != null;
      final bubble = GestureDetector(
        onDoubleTap: tmp || del ? null : () => _react(mid, '❤️'),
        onLongPress: tmp || del ? null : () => _msgMenu(m),
        child: Opacity(opacity: tmp ? 0.6 : 1, child: _content(m, me, w * 0.72, first: first, last: lastG)),
      );
      final col = Column(crossAxisAlignment: me ? CrossAxisAlignment.end : CrossAxisAlignment.start, children: [
        if (widget.isGroup && !me && first)
          Padding(
            padding: const EdgeInsets.only(left: 2, bottom: 3),
            child: Text(personName(p), style: body(12, color: C.muted, weight: FontWeight.w600)),
          ),
        if (m['forwarded'] == true && !del)
          Padding(padding: const EdgeInsets.only(bottom: 3), child: Text('↪ ${mt('fwded')}', style: body(11.5, color: C.muted))),
        if (m['reply_to'] != null && !del) _quote((m['reply_to'] as num).toInt(), me),
        ConstrainedBox(constraints: BoxConstraints(maxWidth: w * 0.72), child: bubble),
        if (!tmp && !del) _reacts(mid),
        if (m['edited_at'] != null && !del) Text(mt('edited'), style: body(11, color: C.muted)),
        if (tmp) Text(mt('sending'), style: body(11, color: C.muted)),
        if (identical(m, lastMine) && seenTxt.isNotEmpty)
          Padding(padding: const EdgeInsets.only(top: 3), child: Text(seenTxt, style: body(11.5, color: C.muted))),
      ]);
      final key = _keys.putIfAbsent(mid, () => GlobalKey());
      out.add(Container(
        key: key,
        color: _hl == mid ? const Color(0x22EFECE6) : null,
        padding: EdgeInsets.only(top: first ? 10 : 2),
        child: _SwipeReply(
          onReply: v36 == true && !_isReq && !tmp && !del ? () => _setReply(m) : null,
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
                            child: Avatar(personName(p), size: 28, url: p?['avatar_url'] as String?, round: true),
                          ),
                        )
                      : null,
                ),
              Flexible(child: col),
            ],
          ),
        ),
      ));
    }
    if (_typingNames.isNotEmpty) {
      out.add(Padding(
        padding: const EdgeInsets.only(top: 10, left: 36),
        child: Align(alignment: Alignment.centerLeft, child: _TypingDots(label: _status())),
      ));
    }
    return out;
  }

  Widget _ctxBar() {
    final r = _reply, e = _edit;
    if (r == null && e == null) return const SizedBox.shrink();
    return Container(
      margin: const EdgeInsets.fromLTRB(12, 0, 12, 0),
      padding: const EdgeInsets.fromLTRB(14, 6, 4, 6),
      decoration: const BoxDecoration(color: Color(0xFF1F1F23), borderRadius: BorderRadius.vertical(top: Radius.circular(18))),
      child: Row(children: [
        Icon(e != null ? Icons.edit_outlined : Icons.reply, size: 18, color: C.accent),
        const SizedBox(width: 10),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
            Text(e != null ? mt('editing') : mt('reply_to', {'n': _who(r!)}), style: body(13, weight: FontWeight.w700)),
            if (r != null) Text(_snippet(r), maxLines: 1, overflow: TextOverflow.ellipsis, style: body(12.5, color: C.muted)),
          ]),
        ),
        IconButton(
          tooltip: mt('cancel'),
          icon: const Icon(Icons.close, size: 20),
          onPressed: () => setState(() {
            if (_edit != null) _ctrl.clear();
            _reply = null;
            _edit = null;
          }),
        ),
      ]),
    );
  }

  Widget _reqBar() {
    final name = widget.otherName;
    return Container(
      margin: const EdgeInsets.fromLTRB(12, 6, 12, 10),
      padding: const EdgeInsets.all(12),
      decoration: const BoxDecoration(
          color: C.surface,
          border: Border(top: BorderSide(color: C.accent, width: 2), left: BorderSide(color: C.line2), right: BorderSide(color: C.line2), bottom: BorderSide(color: C.line2))),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(mt('req_banner', {'n': name}), style: body(14, weight: FontWeight.w700)),
        const SizedBox(height: 2),
        Text(mt('req_hint'), style: body(13, color: C.muted)),
        const SizedBox(height: 10),
        Wrap(spacing: 8, runSpacing: 8, children: [
          RsButton(mt('accept'), primary: true, small: true, onTap: () async {
            if (await setMine(context, _cid, {'accepted_at': DateTime.now().toUtc().toIso8601String()})) {
              setState(() => _row?['is_request'] = false);
              _markRead();
            }
          }),
          RsButton(mt('decline'), small: true, onTap: () async {
            if (await deleteChat(context, _cid) && mounted) Navigator.of(context).pop();
          }),
          RsButton(t('block'), small: true, onTap: _block),
        ]),
      ]),
    );
  }

  /// Aufnahme-Leiste wie bei Instagram: Mülleimer, Welle, Zeit, Senden.
  Widget _recBar() {
    final sec = _recStart == null ? 0 : DateTime.now().difference(_recStart!).inSeconds;
    final ms = DateTime.now().millisecondsSinceEpoch;
    return Container(
      margin: const EdgeInsets.fromLTRB(12, 6, 12, 10),
      padding: const EdgeInsets.all(6),
      decoration: BoxDecoration(color: C.accent, borderRadius: BorderRadius.circular(26)),
      child: Row(children: [
        Semantics(
          button: true,
          label: mt('rec_del'),
          child: InkWell(
            customBorder: const CircleBorder(),
            onTap: () => _stopRec(false),
            child: Container(
              width: 40,
              height: 40,
              decoration: const BoxDecoration(color: Color(0x38000000), shape: BoxShape.circle),
              child: const Icon(Icons.delete_outline, color: Colors.white, size: 22),
            ),
          ),
        ),
        const SizedBox(width: 10),
        Expanded(
          child: ExcludeSemantics(
            child: SizedBox(
              height: 28,
              child: Row(children: [
                for (var i = 0; i < 28; i++)
                  Expanded(
                    child: Container(
                      margin: const EdgeInsets.symmetric(horizontal: 1.2),
                      height: 6 + 20 * (0.5 + 0.5 * math.sin(ms / 160 + i * 0.9)).abs(),
                      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(2)),
                    ),
                  ),
              ]),
            ),
          ),
        ),
        const SizedBox(width: 10),
        Text('${sec ~/ 60}:${(sec % 60).toString().padLeft(2, '0')}',
            style: body(15, color: Colors.white, weight: FontWeight.w700), semanticsLabel: mt('rec_on')),
        const SizedBox(width: 10),
        Semantics(
          button: true,
          label: mt('rec_send'),
          child: InkWell(
            customBorder: const CircleBorder(),
            onTap: () => _stopRec(true),
            child: Container(
              width: 40,
              height: 40,
              decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle),
              child: const Icon(Icons.arrow_upward, color: C.accent, size: 22),
            ),
          ),
        ),
      ]),
    );
  }

  /// Eingabe wie bei Instagram: Pille mit Kamera-Kreis links, rechts Spracheingabe, Mikrofon, Galerie, Sticker;
  /// sobald Text da ist, steht dort „Senden“.
  Widget _inputBar() {
    if (_recorder != null) return _recBar();
    final typing = _ctrl.text.trim().isNotEmpty;
    final editing = _edit != null;
    final media = v36 == true && !editing;
    Widget ico(IconData i, String tip, VoidCallback? onTap, {bool on = false}) => IconButton(
          tooltip: tip,
          onPressed: onTap,
          visualDensity: VisualDensity.compact,
          style: on ? IconButton.styleFrom(backgroundColor: C.accent) : null,
          icon: Icon(i, size: 25, color: on ? Colors.white : C.text),
        );
    return Column(mainAxisSize: MainAxisSize.min, children: [
      _ctxBar(),
      Container(
        margin: EdgeInsets.fromLTRB(12, _reply != null || editing ? 0 : 6, 12, 10),
        padding: const EdgeInsets.fromLTRB(5, 5, 6, 5),
        constraints: const BoxConstraints(minHeight: 52),
        decoration: BoxDecoration(
          color: _igOther,
          borderRadius: _reply != null || editing
              ? const BorderRadius.vertical(bottom: Radius.circular(26))
              : BorderRadius.circular(26),
        ),
        child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
          if (media)
            Semantics(
              button: true,
              label: mt('img_cam'),
              child: InkWell(
                customBorder: const CircleBorder(),
                onTap: _sending ? null : () => _pickImage('cam'),
                child: Container(
                  width: 40,
                  height: 40,
                  decoration: const BoxDecoration(color: C.accent, shape: BoxShape.circle),
                  child: const Icon(Icons.photo_camera, color: Colors.white, size: 21),
                ),
              ),
            ),
          Expanded(
            child: TextField(
              controller: _ctrl,
              focusNode: _focus,
              minLines: 1,
              maxLines: 5,
              maxLength: 2000,
              style: body(15.5),
              cursorColor: C.accent,
              textCapitalization: TextCapitalization.sentences,
              textInputAction: TextInputAction.send,
              onSubmitted: (_) => _send(),
              decoration: InputDecoration(
                hintText: _dict ? mt('dict_on') : t('chat_ph'),
                hintStyle: body(15.5, color: const Color(0xFF9A978F)),
                counterText: '',
                border: InputBorder.none,
                enabledBorder: InputBorder.none,
                focusedBorder: InputBorder.none,
                filled: false,
                isDense: true,
                contentPadding: const EdgeInsets.fromLTRB(12, 11, 8, 11),
              ),
            ),
          ),
          if (_dict || (!typing && !editing)) ico(Icons.keyboard_voice_outlined, mt('dict'), _toggleDict, on: _dict),
          if (!typing && media) ico(Icons.mic_none, mt('rec_rec'), _sending ? null : _startRec),
          if (!typing && media) ico(Icons.photo_outlined, mt('gal'), _sending ? null : () => _pickImage('gal')),
          if (!typing && !editing) ico(Icons.sticky_note_2_outlined, mt('tray'), _sending ? null : _tray),
          if (typing || editing)
            TextButton(
              onPressed: _sending ? null : () => _send(),
              child: Text(editing ? t('save') : t('send'), style: body(15.5, color: C.accent, weight: FontWeight.w700)),
            ),
        ]),
      ),
    ]);
  }

  @override
  Widget build(BuildContext context) {
    final o = _other;
    final url = o?['avatar_url'] as String? ?? (widget.otherId != null ? store.avatars[widget.otherId] : null);
    final ev = widget.eventId == null ? null : store.events.where((x) => x.id == widget.eventId).firstOrNull;
    final w = MediaQuery.of(context).size.width;
    return Scaffold(
      appBar: AppBar(
        titleSpacing: 0,
        leading: IconButton(
          tooltip: MaterialLocalizations.of(context).backButtonTooltip,
          icon: const Icon(Icons.arrow_back_ios_new, size: 22),
          onPressed: () => Navigator.of(context).maybePop(),
        ),
        title: Semantics(
          button: true,
          label: '${widget.otherName}. ${mt('info')}',
          child: InkWell(
            onTap: _info,
            child: ExcludeSemantics(
              child: Row(children: [
                ev != null
                    ? EventTile(ev, size: 36)
                    : AvatarDot(widget.otherName, size: 36, uid: widget.otherId, url: widget.isGroup ? null : url),
                const SizedBox(width: 10),
                Expanded(
                  child: ValueListenableBuilder<int>(
                    valueListenable: actTick,
                    builder: (_, __, ___) {
                      final st = _status();
                      return Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                        Text(widget.otherName, maxLines: 1, overflow: TextOverflow.ellipsis, style: body(16, weight: FontWeight.w700)),
                        if (st.isNotEmpty) Text(st, maxLines: 1, style: body(12.5, color: C.muted)),
                      ]);
                    },
                  ),
                ),
              ]),
            ),
          ),
        ),
        actions: [
          IconButton(tooltip: mt('info'), icon: const Icon(Icons.info_outline), onPressed: _info),
        ],
      ),
      body: Column(children: [
        Expanded(
          child: !_loaded
              ? const Center(child: CircularProgressIndicator())
              : SingleChildScrollView(
                  controller: _scroll,
                  padding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: _bubbles(w)),
                ),
        ),
        SafeArea(top: false, child: _isReq ? _reqBar() : _inputBar()),
      ]),
    );
  }
}

class _DaySep extends StatelessWidget {
  final String label;
  const _DaySep(this.label);
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(top: 20, bottom: 8),
        child: Row(children: [
          const Expanded(child: Divider(color: C.line, height: 1)),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 10),
            child: Text(label, style: body(12, color: C.muted, weight: FontWeight.w600)),
          ),
          const Expanded(child: Divider(color: C.line, height: 1)),
        ]),
      );
}

/// Nach rechts wischen = antworten (wie bei Instagram).
class _SwipeReply extends StatefulWidget {
  final Widget child;
  final VoidCallback? onReply;
  const _SwipeReply({required this.child, this.onReply});
  @override
  State<_SwipeReply> createState() => _SwipeReplyState();
}

class _SwipeReplyState extends State<_SwipeReply> {
  double _dx = 0;
  @override
  Widget build(BuildContext context) {
    if (widget.onReply == null) return widget.child;
    return GestureDetector(
      behavior: HitTestBehavior.translucent,
      onHorizontalDragUpdate: (d) => setState(() => _dx = (_dx + d.delta.dx).clamp(0.0, 80.0)),
      onHorizontalDragEnd: (_) {
        if (_dx > 56) {
          HapticFeedback.selectionClick();
          widget.onReply!();
        }
        setState(() => _dx = 0);
      },
      onHorizontalDragCancel: () => setState(() => _dx = 0),
      child: Stack(children: [
        if (_dx > 8)
          Positioned(
            left: 4,
            top: 0,
            bottom: 0,
            child: Opacity(
              opacity: (_dx / 56).clamp(0.0, 1.0),
              child: const Center(child: Icon(Icons.reply, color: C.accent, size: 22)),
            ),
          ),
        Transform.translate(offset: Offset(_dx, 0), child: widget.child),
      ]),
    );
  }
}

class _TypingDots extends StatefulWidget {
  final String label;
  const _TypingDots({required this.label});
  @override
  State<_TypingDots> createState() => _TypingDotsState();
}

class _TypingDotsState extends State<_TypingDots> with SingleTickerProviderStateMixin {
  late final AnimationController _a = AnimationController(vsync: this, duration: const Duration(milliseconds: 1200));

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // weniger Bewegung, wenn das Handy es so eingestellt hat
    if (MediaQuery.of(context).disableAnimations) {
      _a.stop();
    } else if (!_a.isAnimating) {
      _a.repeat();
    }
  }

  @override
  void dispose() {
    _a.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Semantics(
        liveRegion: true,
        label: widget.label,
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
          color: C.surface2,
          child: AnimatedBuilder(
            animation: _a,
            builder: (_, __) => Row(mainAxisSize: MainAxisSize.min, children: [
              for (var i = 0; i < 3; i++)
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 2),
                  child: Transform.translate(
                    offset: Offset(0, -4 * math.max(0, math.sin((_a.value - i * 0.12) * 2 * math.pi))),
                    child: Container(width: 7, height: 7, decoration: const BoxDecoration(color: C.muted, shape: BoxShape.circle)),
                  ),
                ),
            ]),
          ),
        ),
      );
}

/// Foto im Chat; Antippen öffnet es groß.
class _ChatImage extends StatelessWidget {
  final Map<String, dynamic> m;
  final double maxW;
  const _ChatImage(this.m, {required this.maxW});
  @override
  Widget build(BuildContext context) {
    final path = m['media_path'] as String?;
    final meta = m['media_meta'] is Map ? Map<String, dynamic>.from(m['media_meta'] as Map) : const <String, dynamic>{};
    final w = (meta['w'] as num?)?.toDouble() ?? 4, h = (meta['h'] as num?)?.toDouble() ?? 3;
    final ratio = (w / h).clamp(0.5, 2.0);
    final local = path == null ? null : _localMedia[path];
    final url = mediaUrl(path);
    final Widget pic = local != null
        ? Image.memory(local, fit: BoxFit.cover)
        : url != null
            ? Image.network(url, fit: BoxFit.cover, errorBuilder: (_, __, ___) => const Icon(Icons.broken_image_outlined, color: C.muted))
            : const Center(child: Icon(Icons.image_outlined, color: C.muted));
    return Semantics(
      button: true,
      label: mt('img'),
      child: InkWell(
        onTap: local == null && url == null
            ? null
            : () => Navigator.of(context).push(MaterialPageRoute(
                fullscreenDialog: true,
                builder: (_) => _PhotoView(local: local, url: url))),
        child: Container(
          width: maxW,
          constraints: const BoxConstraints(maxHeight: 360),
          clipBehavior: Clip.antiAlias,
          decoration: BoxDecoration(color: C.surface2, borderRadius: BorderRadius.circular(18)),
          child: AspectRatio(aspectRatio: ratio, child: pic),
        ),
      ),
    );
  }
}

class _PhotoView extends StatelessWidget {
  final Uint8List? local;
  final String? url;
  const _PhotoView({this.local, this.url});
  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Colors.black,
        appBar: AppBar(backgroundColor: Colors.black, leading: IconButton(tooltip: mt('cancel'), icon: const Icon(Icons.close), onPressed: () => Navigator.pop(context))),
        body: Center(
          child: InteractiveViewer(
            maxScale: 5,
            child: local != null ? Image.memory(local!) : Image.network(url!),
          ),
        ),
      );
}

/// Sprachnachricht wie bei Instagram: Play-Knopf, Welle mit Fortschritt, Dauer. Spielt direkt in der App.
class _VoiceMsg extends StatelessWidget {
  final Map<String, dynamic> m;
  final bool me;
  final BorderRadius radius;
  const _VoiceMsg(this.m, {required this.me, required this.radius});
  @override
  Widget build(BuildContext context) {
    final meta = m['media_meta'] is Map ? Map<String, dynamic>.from(m['media_meta'] as Map) : const <String, dynamic>{};
    final dur = (meta['dur'] as num?)?.round() ?? 0;
    final path = m['media_path'] as String?;
    final fg = me ? Colors.white : C.text;
    final seed = ((m['id'] as num?)?.toInt() ?? 0).abs();
    String fmt(int sec) => '${sec ~/ 60}:${(sec % 60).toString().padLeft(2, '0')}';
    return ValueListenableBuilder<int>(
      valueListenable: _VoicePlayer.tick,
      builder: (context, _, __) {
        final active = path != null && _VoicePlayer.path == path;
        final playing = active && _VoicePlayer.playing;
        final total = active && _VoicePlayer.dur.inMilliseconds > 0 ? _VoicePlayer.dur.inMilliseconds : dur * 1000;
        final prog = active && total > 0 ? (_VoicePlayer.pos.inMilliseconds / total).clamp(0.0, 1.0) : 0.0;
        final shown = active && _VoicePlayer.pos > Duration.zero ? _VoicePlayer.pos.inSeconds : dur;
        return Semantics(
          button: true,
          label: '${mt('voice')} ${fmt(dur)}',
          child: InkWell(
            borderRadius: radius,
            onTap: path == null || m['tmp'] == true ? null : () => _VoicePlayer.toggle(context, path),
            child: Container(
              padding: const EdgeInsets.fromLTRB(8, 8, 14, 8),
              decoration: BoxDecoration(color: me ? null : _igOther, gradient: me ? _igGrad : null, borderRadius: radius),
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                Container(
                  width: 34,
                  height: 34,
                  decoration: BoxDecoration(color: me ? Colors.white : C.text, shape: BoxShape.circle),
                  child: Icon(playing ? Icons.pause : Icons.play_arrow, size: 21, color: me ? const Color(0xFFC2140B) : C.bg),
                ),
                const SizedBox(width: 10),
                SizedBox(
                  width: 120,
                  height: 26,
                  child: Row(crossAxisAlignment: CrossAxisAlignment.center, children: [
                    for (var i = 0; i < 24; i++)
                      Expanded(
                        child: Container(
                          margin: const EdgeInsets.symmetric(horizontal: 1),
                          height: 6.0 + ((seed + i * 37) % 19),
                          decoration: BoxDecoration(
                            color: fg.withValues(alpha: (i / 24) < prog ? 1.0 : 0.45),
                            borderRadius: BorderRadius.circular(2),
                          ),
                        ),
                      ),
                  ]),
                ),
                const SizedBox(width: 10),
                Text(fmt(shown), style: body(13, color: fg, weight: FontWeight.w600)),
              ]),
            ),
          ),
        );
      },
    );
  }
}

// ---------------------------------------------------------------- Chat-Infos

class ChatInfoScreen extends StatefulWidget {
  final int cid;
  final String? otherId;
  final String name;
  final bool isGroup;
  final int? eventId;
  final Map<String, dynamic>? row;
  final List<Map<String, dynamic>> msgs, mem;
  const ChatInfoScreen(
      {super.key,
      required this.cid,
      required this.otherId,
      required this.name,
      required this.isGroup,
      required this.eventId,
      required this.row,
      required this.msgs,
      required this.mem});
  @override
  State<ChatInfoScreen> createState() => _ChatInfoScreenState();
}

class _ChatInfoScreenState extends State<ChatInfoScreen> {
  late bool _muted = widget.row?['muted'] == true;
  late bool _pinned = widget.row?['pinned_at'] != null;
  late final bool _arch = widget.row?['archived_at'] != null;
  final _q = TextEditingController();

  @override
  void dispose() {
    _q.dispose();
    super.dispose();
  }

  Widget _switch(String title, String sub, bool v, ValueChanged<bool> on) => Container(
        decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: C.line))),
        child: SwitchListTile(
          contentPadding: EdgeInsets.zero,
          value: v,
          onChanged: on,
          activeThumbColor: C.ink,
          activeTrackColor: C.accent,
          title: Text(title, style: body(15.5)),
          subtitle: Text(sub, style: body(13, color: C.muted)),
        ),
      );

  @override
  Widget build(BuildContext context) {
    final ev = widget.eventId == null ? null : store.events.where((x) => x.id == widget.eventId).firstOrNull;
    final other = widget.mem.where((m) => m['profile_id'] == widget.otherId).firstOrNull?['profiles'] as Map<String, dynamic>?;
    final photos = widget.msgs.where((m) => m['kind'] == 'image' && m['deleted_at'] == null && m['media_path'] != null).toList().reversed.toList();
    final q = _q.text.trim().toLowerCase();
    final hits = q.length < 2
        ? <Map<String, dynamic>>[]
        : widget.msgs
            .where((m) =>
                m['deleted_at'] == null &&
                (m['kind'] ?? 'text') == 'text' &&
                !'${m['body']}'.startsWith('[[') &&
                '${m['body']}'.toLowerCase().contains(q))
            .toList()
            .reversed
            .take(30)
            .toList();
    final st = actText(widget.otherId);
    return Scaffold(
      appBar: AppBar(title: Text(mt('info').toUpperCase(), style: display(20))),
      body: ListView(padding: const EdgeInsets.fromLTRB(18, 8, 18, 40), children: [
        Center(
          child: ev != null
              ? EventTile(ev, size: 84)
              : AvatarDot(widget.name, size: 84, uid: widget.otherId, url: widget.isGroup ? null : (other?['avatar_url'] as String? ?? store.avatars[widget.otherId])),
        ),
        const SizedBox(height: 10),
        Text(widget.name, textAlign: TextAlign.center, style: body(19, weight: FontWeight.w700)),
        Text(
            widget.isGroup
                ? t('members_n', {'n': widget.mem.isEmpty ? 1 : widget.mem.length})
                : [if (st.isNotEmpty) st, if (other?['handle'] != null) '@${other!['handle']}'].join(' · '),
            textAlign: TextAlign.center,
            style: body(14, color: C.muted)),
        const SizedBox(height: 10),
        Center(
          child: Wrap(spacing: 8, children: [
            if (!widget.isGroup && widget.otherId != null)
              RsButton(t('chat_profile'), small: true, onTap: () => openPerson(context, widget.otherId!)),
            if (ev != null)
              RsButton(t('open'), small: true, onTap: () => Navigator.of(context).push(MaterialPageRoute(builder: (_) => EventDetail(ev)))),
          ]),
        ),
        if (v36 == true) ...[
          Section(1, mt('settings')),
          _switch(mt('mute'), mt('mute_sub'), _muted, (v) async {
            setState(() => _muted = v);
            await setMine(context, widget.cid, {'muted_until': v ? '2999-01-01T00:00:00Z' : null});
          }),
          _switch(mt('pin'), mt('pin_sub'), _pinned, (v) async {
            setState(() => _pinned = v);
            await setMine(context, widget.cid, {'pinned_at': v ? DateTime.now().toUtc().toIso8601String() : null});
          }),
        ],
        if (widget.isGroup && widget.mem.isNotEmpty) ...[
          Section(2, mt('members')),
          for (final mm in widget.mem)
            Builder(builder: (context) {
              final p = mm['profiles'] as Map<String, dynamic>?;
              final id = mm['profile_id'] as String;
              return ListTile(
                contentPadding: EdgeInsets.zero,
                leading: AvatarDot(personName(p), size: 40, uid: id, url: p?['avatar_url'] as String?),
                title: Text(id == myId ? mt('you') : personName(p), style: body(15)),
                subtitle: p?['handle'] != null ? Text('@${p!['handle']}', style: body(13, color: C.muted)) : null,
                onTap: id == myId ? null : () => openPerson(context, id),
              );
            }),
        ],
        if (photos.isNotEmpty) ...[
          Section(3, mt('media')),
          GridView.count(
            crossAxisCount: 3,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            mainAxisSpacing: 3,
            crossAxisSpacing: 3,
            children: [
              for (final ph in photos.take(30))
                InkWell(
                  onTap: () => Navigator.pop(context, (ph['id'] as num).toInt()),
                  child: Container(
                    color: C.surface2,
                    child: mediaUrl(ph['media_path'] as String?) != null
                        ? Image.network(mediaUrl(ph['media_path'] as String?)!, fit: BoxFit.cover)
                        : (_localMedia[ph['media_path']] != null
                            ? Image.memory(_localMedia[ph['media_path']]!, fit: BoxFit.cover)
                            : const Icon(Icons.image_outlined, color: C.muted)),
                  ),
                ),
            ],
          ),
        ],
        Section(4, mt('find')),
        TextField(
          controller: _q,
          onChanged: (_) => setState(() {}),
          style: body(15.5),
          cursorColor: C.accent,
          decoration: InputDecoration(hintText: mt('search'), prefixIcon: const Icon(Icons.search, color: C.muted)),
        ),
        if (q.length >= 2 && hits.isEmpty) Padding(padding: const EdgeInsets.only(top: 10), child: Text(mt('find_none'), style: body(14, color: C.muted))),
        for (final h in hits)
          ListTile(
            contentPadding: EdgeInsets.zero,
            title: Text('${h['body']}', maxLines: 2, overflow: TextOverflow.ellipsis, style: body(14.5)),
            subtitle: Text(
                '${h['sender'] == myId ? mt('you') : personName(h['profiles'] as Map<String, dynamic>?)} · ${ago(h['created_at'] as String?)}',
                style: body(12.5, color: C.muted)),
            onTap: () => Navigator.pop(context, (h['id'] as num).toInt()),
          ),
        Section(5, mt('more')),
        Wrap(spacing: 8, runSpacing: 8, children: [
          if (v36 == true)
            RsButton(mt(_arch ? 'unarchive' : 'archive'), small: true, icon: Icons.archive_outlined, onTap: () async {
              if (await setMine(context, widget.cid, {'archived_at': _arch ? null : DateTime.now().toUtc().toIso8601String()},
                      _arch ? null : mt('archived')) &&
                  context.mounted) {
                Navigator.pop(context, -1);
              }
            }),
          if (v36 == true)
            RsButton(mt('delete'), small: true, icon: Icons.delete_outline, onTap: () async {
              if (await deleteChat(context, widget.cid) && context.mounted) Navigator.pop(context, -1);
            }),
          if (widget.isGroup)
            RsButton(t('leave_group'), small: true, onTap: () async {
              try {
                await sb.rpc('leave_chat', params: {'p_conv': widget.cid});
                inboxTick.value++;
                if (context.mounted) Navigator.pop(context, -1);
              } catch (_) {
                if (context.mounted) showErr(context);
              }
            }),
          if (!widget.isGroup && widget.otherId != null)
            RsButton(t('block'), small: true, icon: Icons.block, onTap: () async {
              if (!await confirmBox(context, t('block_q'), t('block'))) return;
              try {
                await sb.from('blocks').insert({'blocker': myId, 'blocked': widget.otherId});
                inboxTick.value++;
                if (!context.mounted) return;
                toast(context, t('blocked'));
                Navigator.pop(context, -1);
              } catch (_) {
                if (context.mounted) showErr(context);
              }
            }),
          RsButton(widget.isGroup ? t('report_group') : t('report'), small: true, icon: Icons.flag_outlined, onTap: () {
            reportContent(context,
                kind: widget.isGroup ? 'group' : 'profile', targetUser: widget.otherId, refId: widget.cid, snippet: widget.name);
          }),
        ]),
        const SizedBox(height: 14),
        Text(t('chat_safety'), style: body(12.5, color: C.muted)),
      ]),
    );
  }
}

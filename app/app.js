/* Rave Strngrs – web app (real data via Supabase).
   Plain JavaScript, no build step. Hash routing: #events, #event-<id>, #map, #map-<venueId>, #club-<id>,
   #artists, #u-<handle>, #connect, #me, #login, #new-event, #promoter, #admin. */
(function(){
'use strict';

var SB_URL='https://wnmxloykrnbrpvzxhnsb.supabase.co';
var SB_KEY='sb_publishable_4vHWXBP7d04RUXs7lOQ9nA_yys9gxdN';   /* publishable key: safe in the browser, protected by Row Level Security */
/* Mail-Links (Passwort, Bestätigung) kommen als #access_token=…&type=recovery zurück.
   Ältere Links hängen das an einen vorhandenen Hash (#newpw#access_token=…), das versteht supabase-js nicht:
   vorher geradeziehen. Und merken, dass es ein Passwort-Link war. */
(function(){ var h=location.hash||'', i=h.indexOf('access_token=');
  if(i>1){ h='#'+h.slice(i); try{ history.replaceState(null,'',location.pathname+location.search+h); }catch(e){ location.hash=h; } }
  if(/type=recovery/.test(location.hash||'')){ try{ sessionStorage.setItem('rs-recovery','1'); }catch(e){} }
})();
var sb=window.supabase.createClient(SB_URL,SB_KEY);
/* Ziel für Mail-Links: die Startseite ohne Hash (ein Hash im Ziel würde die Anmelde-Daten im Link kaputt machen) */
function authBack(){ return location.origin+location.pathname; }

/* ---------- Texts ---------- */
var T={
  de:{
    nav_feed:'Feed',nav_explore:'Entdecken',nav_create:'Neu',nav_crew:'Crew',feed_stories:'Diese Woche',feed_demo:'Beispiel',feed_demo_note:'Beispiel-Beiträge von Veranstaltern: nur hier in der Vorschau, nicht echt.',feed_more:'Mehr anzeigen',feed_end:'Du hast alles gesehen.',feed_crewchat:'Crew-Chat zum Event',
    ex_all:'Alles',ex_search:'Events, Clubs, Artists, Leute suchen',ex_clubs:'Clubs & Veranstalter',ex_people:'Leute',ex_nohit:'Nichts gefunden.',
    cr_t:'Neu erstellen',cr_event:'Event eintragen',cr_event_d:'Für Veranstalter und Promoter',cr_crew:'Crew suchen',cr_crew_d:'Schreib Leute an, die auch hingehen',cr_group:'Gruppe gründen',cr_group_d:'Gruppen-Chat für dich und deine Leute',cr_post:'Beitrag schreiben',
    crew_sub:'Leute, die zu den gleichen Events gehen wie du.',crew_find:'Leute suchen',crew_sugg:'Gehen auch zu deinen Events',crew_none:'Sag bei einem Event „Ich gehe hin“, dann siehst du hier, wer noch kommt.',
    pr_events:'Events',pr_going:'Geht hin',pr_saved:'Gemerkt',pr_more:'Mehr',pr_share:'Profil teilen',pr_all:'Verifizierung und eingereichte Events',
    org_label:'Label',org_collective:'Kollektiv',org_series:'Eventreihe',org_promoter:'Veranstalter',org_festival:'Festival',by_org:'Veranstaltet von',org_dates:'Nächste Termine',org_none:'Gerade keine Termine bei uns. Folge, dann sagen wir Bescheid.',org_next_n:'{n} Termine',org_follow_toast:'Du bekommst Bescheid, wenn neue Termine kommen.',orgs_t:'Veranstalter, Clubs & Agenturen',org_agency:'Booking-Agentur',org_ig:'Instagram vom Veranstalter',dir_sub:'Alle Veranstalter, Kollektive, Clubs, Agenturen und Labels aus unseren Events. Von A bis Z.',dir_tab_orgs:'Veranstalter & Kollektive',dir_tab_clubs:'Clubs',dir_tab_agency:'Booking-Agenturen',dir_tab_label:'Labels',dir_club:'Club',dir_featured:'Hervorgehoben',dir_busy:'Gerade viele Termine',dir_search:'Suche',dir_search_ph:'Name oder Stadt',dir_country:'Land',dir_type:'Art',dir_all:'Alle',dir_count:'{n} Einträge',dir_next:'Nächstes Event: {d}, {c}',dir_no_next:'Gerade kein Termin bei uns',dir_agency_none:'Noch keine Booking-Agenturen eingetragen. Du bist eine? Schreib uns.',past_t:'Vergangene Events',past_none:'Noch keine vergangenen Events bei uns.',art_search_ph:'Name des Artists',art_genre:'Genre',art_plays_in:'Spielt in',art_saved_f:'Gemerkt ({n})',art_count:'{n} Artists',art_more:'Suche nutzen, um alle zu sehen',art_kicker:'Artist',art_no_genre:'Genre unbekannt',art_unclaimed:'Dieses Profil kommt aus den Line-ups unserer Events. Instagram und SoundCloud erscheinen, sobald der Artist sein Profil verifiziert.',art_save:'Merken',art_saved:'Gemerkt',art_profile:'Zum Profil',art_next:'Nächste Gigs',art_none:'Gerade keine Gigs bei uns.',orgs_search:'z. B. UNREAL, 44 Label, Teletech',note_new_org:'Neu von {o}: {e}',follow:'Folgen',following_btn:'Du folgst',
    tagline:'Nie mehr allein raven.',new_here:'Neu hier? Konto erstellen',have_account:'Schon dabei? Einloggen',skip:'Erst mal umschauen',legal_hint:'Mit der Anmeldung akzeptierst du Nutzungsbedingungen und Datenschutz.',
    loc_btn:'Meine Stadt finden',loc_wait:'Suche deine Stadt …',loc_ok:'Stadt: {c}',loc_far:'Nächste Stadt mit Events: {c}',loc_fail:'Standort nicht gefunden. Wähl deine Stadt einfach aus.',loc_denied:'Standort nicht erlaubt. Du kannst die Stadt auch auswählen.',loc_none:'Dein Gerät kann keinen Standort liefern.',
    followers_l:'Follower',following_l:'Folgt',write_dm:'Schreiben',
    edit_profile:'Profil bearbeiten',
    av_t:'Profilbild', av_pick:'Bild wählen', av_change:'Bild ändern', av_del:'Entfernen', av_hint:'JPG oder PNG. Wird quadratisch zugeschnitten.', av_busy:'Lädt hoch …', av_ok:'Profilbild gespeichert', av_gone:'Profilbild entfernt', av_err:'Bild konnte nicht hochgeladen werden', av_add:'Profilbild hinzufügen',
    crew_group:'Crew-Gruppe',crew_group_join:'Crew-Gruppe beitreten',leave_group:'Gruppe verlassen',send_to_chat:'In Chat senden',sent_ok:'Gesendet.',event_msg:'hat ein Event geteilt',event_gone:'Event nicht mehr verfügbar',members_n:'{n} Mitglieder',open:'Öffnen',invite_t:'Freunde einladen',invite_sub:'Wer über deinen Link mitmacht, landet direkt in einem Chat mit dir.',invite_msg:'Komm zu Rave Strngrs, dann gehen wir zusammen raven 🖤',invite_n:'{n} über deinen Link dabei',qr_t:'Dein QR-Code',qr_sub:'Im Club zeigen: scannen, mitmachen, schon seid ihr im Chat.',copy_link:'Link kopieren',
    highlight:'Highlight',
    settings:'Einstellungen',set_account:'Konto',set_privacy:'Privatsphäre',set_session:'Sitzung',set_email:'E-Mail ändern',set_email_hint:'Wir schicken dir einen Bestätigungslink an die neue Adresse. Erst nach dem Klick wird sie geändert.',set_email_sent:'Check dein Postfach und bestätige die neue Adresse.',reset_rate:'Gerade wurden zu viele Mails verschickt. Versuch es in einer Stunde nochmal.',set_notify_tickets:'Ticket-Alarm',set_notify_tickets_sub:'Wenn Tickets für gemerkte Events rauskommen',set_notify_new:'Neue Termine',set_notify_new_sub:'Wenn Clubs, denen du folgst, neue Events haben',set_notify_reminder:'Erinnerung',set_notify_reminder_sub:'Am Tag vor deinen Events',set_dm_open:'Nachrichten von allen',set_dm_open_sub:'Aus: Nur Leute, mit denen du schon schreibst, erreichen dich',set_going_visible:'„Ich gehe hin“ öffentlich',set_going_visible_sub:'Andere sehen, dass du hingehst (gilt für neue Zusagen)',set_blocked:'Blockierte Personen',set_blocked_none:'Du hast niemanden blockiert.',unblock:'Freigeben',
    signup_exists:'Mit dieser E-Mail gibt es schon ein Konto. Melde dich an oder nutze „Passwort vergessen?“.',
    alarm_set:'Ticket-Alarm',alarm_on:'Ticket-Alarm an',alarm_note:'Noch keine Tickets? Aktivier den Ticket-Alarm, wir sagen dir Bescheid, sobald sie da sind.',alarm_toast:'Ticket-Alarm an. Wir melden uns, sobald es Tickets gibt.',get_tix:'Tickets',inbox_t:'Benachrichtigungen',inbox_empty:'Noch nichts da. Merk dir Events oder folge Clubs. Dann melden wir uns hier, sobald Tickets rauskommen oder neue Termine dazukommen.',note_tickets:'Tickets sind da: {e}',note_new:'Neu bei {v}: {e}',note_rem:'Morgen: {e}',inbox_note:'Push-Nachrichten aufs Handy kommen mit der App. Bis dahin landet alles hier.',
    nav_home:'Home',nav_events:'Events',nav_map:'Karte',nav_artists:'Artists',nav_connect:'Chats',nav_me:'Profil',
    home_hi:'Was geht',inst_t:'Rave Strngrs als App',inst_sub:'Leg die App auf deinen Startbildschirm. Dann öffnet sie sich wie eine normale App.',inst_btn:'Installieren',inst_ios:'Auf dem iPhone: unten auf Teilen tippen, dann „Zum Home-Bildschirm“.',inst_x:'Später',ride_t:'Mitfahren',ride_sub:'Fährst du mit dem Auto hin und hast Plätze frei? Oder suchst du eine Mitfahrt? Schreib den Fahrer direkt an und teilt euch die Spritkosten.',ride_from:'Abfahrt in',ride_when:'Abfahrtszeit',ride_seats:'Freie Plätze',ride_note:'Hinweis (optional)',ride_note_ph:'z.B. Rückfahrt ca. 6 Uhr, Spritkosten teilen',ride_offer:'Mitfahrt anbieten',ride_none:'Noch keine Mitfahrten. Fährst du hin? Biete Plätze an.',ride_login:'Logg dich ein, um Mitfahrten zu sehen und anzubieten.',ride_line:'{from} → {to}',ride_seats_n:'{n} Plätze frei',ride_seat_1:'1 Platz frei',ride_open:'+ Mitfahrt anbieten',ride_mine:'Deine Fahrt',del_t:'Konto löschen',del_sub:'Löscht dein Profil, deine Zusagen, Crew-Einträge, Nachrichten und Bewertungen endgültig. Das lässt sich nicht rückgängig machen.',del_btn:'Konto endgültig löschen',del_q:'Wirklich löschen? Tipp zur Bestätigung LÖSCHEN ein.',del_word:'LÖSCHEN',del_done:'Dein Konto wurde gelöscht.',crew_find:'Crew finden',crew_find_sub:'Allein unterwegs oder noch Platz in der Gruppe? Schreib kurz, wer du bist. Andere können dich direkt anschreiben.',crew_ph:'z.B. Wir sind zu zweit aus Neukölln und suchen noch Leute zum Vorglühen und Hingehen',crew_post:'Eintragen',crew_del:'Löschen',crew_none:'Noch sucht niemand Anschluss. Trag dich als Erste:r ein.',crew_login:'Logg dich ein, um zu sehen, wer für diesen Abend noch Leute sucht.',crew_mine:'Dein Eintrag',msg_btn:'Nachricht',chats:'Chats',chats_none:'Noch keine Chats. Schreib Leute bei einem Event unter „Crew finden“ an.',chat_ph:'Nachricht …',send:'Senden',chat_today:'Heute',chat_yday:'Gestern',chat_profile:'Profil ansehen',chat_opts:'Optionen',send_heart:'Herz senden',stk_t:'Sticker',gif_t:'GIFs',tray_open:'Sticker, GIFs und Events',tray_x:'Schließen',gif_ph:'GIPHY durchsuchen',gif_note:'Die GIF-Suche läuft über GIPHY (USA). Dabei gehen deine IP-Adresse und dein Suchbegriff an GIPHY.',gif_tap:'GIF antippen zum Laden',gif_tap_sub:'Lädt von GIPHY (USA)',gif_none:'Keine GIFs gefunden.',gif_err:'GIFs laden gerade nicht.',gif_by:'Powered by GIPHY',gif_prev:'GIF',stk_prev:'Sticker',stk_bin_da:'Bin da',stk_wo:'Wo bist du?',stk_bar:'Treff an der Bar',stk_floor:'Floor jetzt',stk_after:'Afterhour?',stk_wasser:'Wasser?',stk_akku:'Akku leer',stk_raus:'Bin draußen',stk_garderobe:'Garderobe',stk_bahn:'Erste Bahn?',stk_home:'Zuhause ✓',stk_bass:'Bass!!!',chat_start:'Sag Hallo 👋',chat_safety:'Triff dich zuerst an öffentlichen Orten und teil nur, was du teilen willst.',rate_limited:'Zu viele Nachrichten, warte kurz.',unread_n:'{n} neu',chat_with:'Chat mit {n}',you_:'Du',block_q:'{n} blockieren? Ihr seht euch dann nicht mehr und könnt euch nicht mehr schreiben.',crew_cnt:'{n} suchen Leute',pick_kicker:'Willkommen',pick_t:'Wo ravst du?',pick_sub:'Wähl deine Stadt, dann zeigen wir dir zuerst, was dort läuft. Du kannst sie jederzeit oben ändern.',pick_other:'Andere Stadt',pick_all:'Überall in DE',crew_t:'Wer kommt mit?',crew_sub:'Schick das Event in deine Gruppe. Wer zusagt, sieht, wer noch hingeht.',crew_wa:'In WhatsApp teilen',crew_more:'Teilen …',crew_copy:'Link kopieren',crew_msg:'Kommst du mit? 🖤',crew_going:'{n} gehen schon hin',adm_refs:'Herkunft (30 Tage)',adm_refs_sub:'Besuche über geteilte Links und neue Konten je Quelle.',ref_visits:'Besuche',ref_signups:'Konten',home_hi_name:'Was geht, {n}',home_sub:'Dein Wochenende, News aus der Szene und was neu ist.',home_city:'Stadt',home_all:'Überall',
    home_weekend:'Dein Wochenende',home_today:'Heute und morgen',home_weekend_none:'Für dieses Wochenende ist hier noch nichts eingetragen.',home_all_events:'Alle Events',
    home_remind:'Du gehst hin',home_new:'Neu in der App',home_news:'News',home_ticker:'Aus der Szene',home_kicker:'Techno · Deutschland · Heute Nacht',ticker_note:'Schlagzeilen von Groove, Mixmag und DJ Mag. Ein Tipp öffnet den Artikel beim Magazin.',
    no_posts:'Noch keine Beiträge.',post_write:'Beitrag schreiben',post_title:'Überschrift',post_body:'Text',post_link:'Link (optional)',post_publish:'Veröffentlichen',post_done:'Beitrag ist online',
    kind_news:'Redaktion',kind_artist:'Artist',kind_club:'Club',home_artists:'Verifizierte Artists entdecken',ago_now:'gerade eben',ago_min:'vor {n} Min.',ago_h:'vor {n} Std.',ago_d:'vor {n} Tagen',ago_1d:'gestern',
    banner:'Beta: Events aus öffentlichen Kalendern (ohne Gewähr). Konten sind echt.',
    grp_tag:'Gruppe',rv_t:'Raver finden',rv_ph:'Name oder @handle',rv_none:'Niemand gefunden.',rv_min:'Tipp mindestens 2 Zeichen.',grp_new:'Neue Gruppe',grp_name:'Name der Gruppe',grp_pick:'Leute auswählen',grp_create:'Gruppe erstellen',grp_need:'Gib der Gruppe einen Namen und wähl mindestens eine Person.',grp_add:'Leute hinzufügen',grp_added:'{n} hinzugefügt',grp_rename:'Umbenennen',grp_rename_q:'Neuer Name der Gruppe',grp_members:'Mitglieder',grp_fol:'Leute, denen du folgst',grp_sel:'Ausgewählt',remove_x:'{n} entfernen',seen:'Gesehen',seen_n:'Gesehen von {n}',react:'Reagieren',react_with:'Mit {e} reagieren',ice_t:'Eisbrecher',ice_1:'Welcher Club ist gerade dein Favorit?',ice_2:'Wen willst du unbedingt noch live sehen?',ice_3:'Peaktime oder Afterhour?',ice_4:'Mit wem gehst du hin? Ist in eurer Crew noch Platz?',ice_ev:'Du gehst auch zu {e}? Lass uns zusammen hin!',common_t:'Ihr geht beide zu',dm_closed:'Diese Person nimmt gerade keine neuen Nachrichten an.',conn_say:'Geht auch hin. Sag Hallo!',new_msg_from:'Neue Nachricht von {n}',verified_a:'verifiziert',nav_aria:'Hauptmenü',lang_aria:'Sprache',upd_new:'Neue Version da.',upd_reload:'Neu laden',loading:'Lädt …',load_err:'Die Daten konnten nicht geladen werden. Prüf deine Verbindung und lade neu.',retry:'Neu laden',
    events_title:'Raves in Deutschland',events_sub:'Finde Nächte, DJs und Leute, die auch hinwollen.',
    search:'Suche',search_ph:'Event, Club oder DJ',city:'Stadt',all_cities:'Alle Städte',when:'Zeitraum',
    when_all:'Alle Termine',when_week:'Nächste 7 Tage',when_month:'Nächste 30 Tage',genre_all:'Alle Genres',
    type_all:'Alles',type_club:'Clubnächte',type_fest:'Festivals & Open Airs',fest_tag:'Festival',fest_note:'Alle bestätigten Festivals in Deutschland und Europa für die nächsten Monate. Im normalen Kalender tauchen sie etwa zwei Monate vorher auf.',kind_event_site:'Festival- und Event-Gelände',kind_seasonal:'Open Air, nur in der Saison',kind_note:'Erscheint auf der Karte nur, wenn hier etwas ansteht.',f_end:'Ende (optional, bei mehrtägigen Events)',
    n_events:'{n} Events',none_found:'Keine Events gefunden. Probier weniger Filter.',going_n:'{n} aus der Community',
    back:'Zurück',date:'Datum',time:'Beginn',venue:'Ort',tba:'siehe Quelle',lineup:'Line-up',and_more:'und {n} weitere',
    lineup_tba:'Das Line-up steht noch nicht fest oder liegt uns nicht vor. Details über die Quelle.',
    banner_by:'Banner',
    who_goes:'Wer geht hin',nobody:'Noch niemand aus der Community. Sei die erste Person.',login_to_see:'Melde dich an, um zu sehen, wer hingeht.',
    go:'Ich gehe hin',going:'Du gehst hin',save_ev:'Merken',saved_ev:'Gemerkt',fr_n:'{n} deiner Leute',fr_going:'Von deinen Leuten gehen hin',home_friends:'Deine Leute gehen hin',home_foryou:'Für dich',foryou_note:'Events von Artists und Clubs, denen du folgst.',foryou_empty:'Folge Artists und Clubs, dann landen ihre Termine hier.',new_badge:'Neu',n_new:'{n} neu seit deinem letzten Besuch',following:'Folge ich',follow_club:'Club folgen',followed_club:'Du folgst dem Club',push_note:'Push-Benachrichtigungen kommen mit der Handy-App. Bis dahin siehst du Neues unter „Für dich“ auf Home.',cd_in:'Noch {t}',cd_live:'Läuft gerade',cd_h:'{h} Std {m} Min',cd_d:'{d} T {h} Std',tix_t:'Tickets',tix_available:'Tickets verfügbar',tix_few:'Nur noch wenige Tickets',tix_sold_out:'Ausverkauft',tix_unknown:'Ticketstatus unbekannt',tix_shop:'Tickets im Ticketshop',tix_price:'Preis',tix_official:'Offizieller Ticketshop',tix_resale_off:'Offizieller Wiederverkauf',tix_swap:'TicketSwap: Tickets für {v}',tix_swap_note:'TicketSwap ist ein Fan-zu-Fan-Marktplatz mit Käuferschutz. Der Link zeigt alle Angebote für diesen Club, wähl dort dein Datum. Nicht jedes Event wird auf TicketSwap gehandelt. Wir haben keine Verbindung zu TicketSwap.',scam_t:'Achtung vor Ticket-Betrug',scam_1:'Zahl nie per PayPal „Freunde & Familie“, Überweisung oder Gutscheinkarten an Fremde. Dann ist dein Geld weg.',scam_2:'Screenshots oder PDFs von Tickets können zigfach verkauft werden. Sicher ist nur eine offizielle Umschreibung auf deinen Namen.',scam_3:'Wer Druck macht („nur noch heute“, „schnell zahlen“), ist meistens Betrug.',scam_4:'Kauf am besten über offizielle Shops oder Plattformen mit Käuferschutz.',rr6:'Ticket-Betrug',f_price:'Preis (z. B. 15–20 €)',f_tstatus:'Ticketstatus',share_more:'',login_why:'Danach geht es direkt dort weiter, wo du warst.',no_rating:'Noch keine Bewertung',route:'Route',close:'Schließen',map_fail:'Die Karte kann auf diesem Gerät nicht geladen werden. Unten findest du alle Orte als Liste.',rev_t:'Bewertungen',rev_none:'Noch keine Bewertungen. Sei die erste Person!',rev_write:'Club bewerten',rev_edit:'Deine Bewertung ändern',rev_overall:'Gesamt',rev_sound:'Sound',rev_crowd:'Crowd',rev_door:'Tür & Einlass',rev_safety:'Awareness & Sicherheit',rev_body:'Was sollten andere wissen? (optional)',rev_send:'Bewertung speichern',rev_saved:'Danke für deine Bewertung!',rev_need_star:'Bitte gib mindestens eine Gesamtwertung.',rev_login:'Melde dich an, um den Club zu bewerten.',rev_n:'{n} Bewertungen',rev_one:'1 Bewertung',rev_rules:'Bewerte fair und aus eigener Erfahrung. Keine Namen von Türstehern oder Gästen.',pop_hint:'Tippen für Details',gcal:'In Google Kalender',share:'Teilen',copied:'Link kopiert',tickets:'Tickets & Infos',show_map:'Auf der Karte zeigen',
    nophone_t:'Foto- und Videoverbot',nophone_d:'Der Veranstalter nennt ein Foto- und Videoverbot. Das Handy bleibt in der Tasche, Connect davor und danach.',
    source_t:'Quelle',source_note:'Bitte Zeit, Line-up und Preis beim Veranstalter prüfen.',report_ev:'Falsche Angaben melden',
    aware_t:'Awareness & Sicherheit',aware_d:'Wenn es dir oder anderen nicht gut geht: Sprich das Awareness-Team, die Security oder das Barpersonal an. Im Notfall 112 anrufen.',aware_team:'Awareness vor Ort: {x}',
    pending:'In Prüfung',no_event:'Dieses Event gibt es nicht (mehr).',
    rules_t:'Regeln & Infos',r_phone:'Handy & Fotos',r_door:'Einlass',r_age:'Alter',r_access:'Barrierefreiheit',r_aware:'Awareness',not_set:'Noch nicht vom Club hinterlegt',photo_ban:'Fotoverbot, Handykamera wird am Einlass abgeklebt',
    upcoming:'Kommende Events',open_club:'Club-Seite',no_club:'Diesen Club gibt es nicht.',
    map_title:'Karte',map_sub:'Alle Clubs und Events auf einen Blick. Mit der Maus über einen Punkt fahren oder auf dem Handy antippen zeigt die Vorschau.',
    only_events:'Nur Orte mit Events',venues_t:'Alle Orte',ev_one:'1 Event',ev_many:'{n} Events',pick_marker:'Tippe auf einen Marker, um Events und Details zu sehen.',
    summary_map:'{v} Orte mit {e} Events im gewählten Zeitraum.',no_ev_here:'Keine Events an diesem Ort im gewählten Zeitraum.',
    approx:'Position ungefähr',zoom_in:'Vergrößern',zoom_out:'Verkleinern',zoom_reset:'Ganz Deutschland',loc_me:'Mein Standort',leg_ev:'Mit Events',leg_none:'Ohne Events',zero:'keine Events',
    artists_title:'Artists',artists_sub:'Alle DJs und Live-Acts aus den Line-ups unserer Events. Das rote Häkchen bedeutet: verifiziertes Profil.',
    no_artists:'Noch keine verifizierten Artists. Du legst auf? Beantrage die Verifizierung in deinem Profil.',verified:'Verifizierter Artist',
    m_search:'Suchen',m_search_l:'Chats, Leute und Nachrichten durchsuchen',m_new:'Neue Nachricht',m_req:'Anfragen',m_req_n:'Anfragen ({n})',m_req_t:'Nachrichtenanfragen',m_req_sub:'Nachrichten von Leuten, denen du nicht folgst. Sie sehen erst, dass du gelesen hast, wenn du annimmst.',m_req_none:'Keine Anfragen.',m_req_banner:'{n} möchte dir schreiben. Du folgst der Person nicht.',m_req_hint:'Erst wenn du annimmst, sieht die Person, dass du ihre Nachrichten gelesen hast.',m_accept:'Annehmen',m_decline:'Löschen',m_arch:'Archiv',m_arch_n:'Archiv ({n})',m_arch_none:'Nichts archiviert.',m_f_all:'Alle',m_f_groups:'Gruppen',m_f_empty:'Hier ist gerade nichts.',m_filter:'Chats filtern',m_pin:'Anpinnen',m_pin_sub:'Bleibt oben in deiner Chatliste.',m_unpin:'Lösen',m_mute:'Stummschalten',m_mute_sub:'Keine Hinweise und kein Zähler für diesen Chat.',m_unmute:'Ton an',m_archive:'Archivieren',m_unarchive:'Aus dem Archiv holen',m_archived:'Archiviert',m_delete:'Chat löschen',m_delete_q:'Chat löschen? Der Verlauf verschwindet nur bei dir.',m_deleted:'Chat gelöscht',m_markread:'Als gelesen markieren',m_opts:'Optionen für {n}',m_pinned:'Angepinnt',m_muted:'Stumm',m_online:'Jetzt aktiv',m_active:'Aktiv vor {t}',m_typing:'tippt …',m_typing_n:'{n} tippt …',m_reply:'Antworten',m_reply_to:'Antwort an {n}',m_you_self:'dich selbst',m_copy:'Kopieren',m_fwd:'Weiterleiten',m_fwd_t:'Weiterleiten an',m_fwded:'Weitergeleitet',m_edit:'Bearbeiten',m_editing:'Nachricht bearbeiten',m_edited:'Bearbeitet',m_unsend:'Zurückziehen',m_unsend_q:'Nachricht für alle zurückziehen?',m_unsent:'Nachricht zurückgezogen',m_report:'Melden',m_report_grp:'Gruppe melden',m_sent:'Gesendet',m_sending:'Wird gesendet …',m_img:'Foto',m_img_send:'Foto senden',m_img_open:'Foto groß ansehen',m_img_err:'Foto konnte nicht gesendet werden.',m_voice:'Sprachnachricht',m_voice_rec:'Sprachnachricht aufnehmen',m_rec_del:'Aufnahme löschen',m_cam:'Kamera',m_voice_play:'Abspielen',m_voice_pause:'Pause',m_voice_no:'Aufnehmen geht hier nicht: Der Browser kann es nicht oder das Mikrofon ist gesperrt.',m_rec_on:'Aufnahme läuft',m_cancel:'Abbrechen',m_info:'Chat-Infos',m_media:'Geteilte Fotos',m_find:'Im Chat suchen',m_find_none:'Nichts gefunden.',m_people:'Leute',m_msgs:'Nachrichten',m_sugg:'Vorschläge', m_empty_t:'Noch keine Chats', m_empty_p:'Hier schreibst du mit Ravern, zum Beispiel mit Leuten, die zum selben Event gehen wie du.', m_find_ravers:'Raver suchen',m_find_short:'Raver finden',m_req_short:'Anfragen', m_sugg_ev:'Gehen auch zu deinen Events', m_goes_too:'geht auch zu {e}', m_say_hi:'Hallo sagen', m_hint:'Tipp: Halt einen Chat gedrückt, dann kannst du ihn anpinnen, stummschalten oder archivieren.', m_hint_ok:'Verstanden',m_events:'Events',m_ev_none:'Merk dir Events oder sag „Ich gehe hin“, dann kannst du sie hier teilen.',m_notif_t:'Benachrichtigungen im Browser',m_notif_on:'Einschalten',m_notif_sub:'Damit du neue Nachrichten auch siehst, wenn Rave Strngrs im Hintergrund offen ist.',m_notif_ok:'Benachrichtigungen sind an.',m_notif_denied:'Benachrichtigungen sind im Browser gesperrt. Du kannst sie in den Website-Einstellungen erlauben.',m_new_photo:'hat ein Foto geschickt',m_new_voice:'hat eine Sprachnachricht geschickt',m_crew:'Deine Crew',m_jump:'Zur ursprünglichen Nachricht springen',m_quote_gone:'Nachricht nicht mehr verfügbar',m_msg_opts:'Optionen für die Nachricht',m_more:'Mehr',
    set_notify_messages:'Neue Nachrichten',set_notify_messages_sub:'Hinweis bei neuen Nachrichten. Stummgeschaltete Chats und Anfragen bleiben still.',set_show_activity:'Aktivitätsstatus zeigen',set_show_activity_sub:'Leute, mit denen du chattest, sehen, ob du gerade aktiv bist. Ist es aus, siehst du das bei anderen auch nicht.',set_read_receipts:'Lesebestätigungen senden',set_read_receipts_sub:'Andere sehen „Gesehen“, wenn du ihre Nachricht gelesen hast.',
    connect_title:'Chats',connect_sub:'Finde Raver, folge ihnen und schreib ihnen.',conn_ev_t:'Gehen zu deinen Events',conn_fol_t:'Du folgst',conn_fol_none:'Du folgst noch niemandem. Such oben nach Leuten oder folge Leuten von deinen Events.',conn_all:'Alle ansehen',conn_next_t:'Deine nächsten Events',conn_n:'{n} Leute gehen auch hin. Sag Hallo!',conn_n1:'{n} geht auch hin. Sag Hallo!',conn_n0:'Noch niemand sonst. Starte die Event-Gruppe und lad Leute ein!',conn_grp:'Event-Gruppe',conn_noev:'Markier Events mit „Ich gehe hin“. Dann siehst du hier, wer noch hingeht, und kannst direkt Hallo sagen.',conn_toev:'Events entdecken',msg_hi:'👋 Hey sagen',news_t:'Neuigkeiten',read_all:'Alle als gelesen markieren',news_empty:'Noch nichts Neues. Hier landen neue Nachrichten, neue Follower und Hinweise zu deinen Events.',note_follow:'{n} folgt dir jetzt',news_dm:'{p} hat dir geschrieben',news_dm_n:'{p} hat dir {n} Nachrichten geschrieben',news_grp:'{n} neue Nachrichten in {g}',someone:'Jemand',unread:'Ungelesen',connect_login:'Melde dich an und markier Events mit "Ich gehe hin", dann siehst du hier, wer noch hingeht.',
    connect_none:'Noch niemand sonst bei deinen Events. Markier mehr Events oder lad Freunde ein.',goes_to:'geht zu',
    chat_soon:'Mitfahrgelegenheiten findest du direkt beim jeweiligen Event.',
    login_t:'Anmelden',signup_t:'Registrieren',email:'E-Mail',password:'Passwort',pw_hint:'Mindestens 8 Zeichen',display_name:'Anzeigename',
    login_btn:'Anmelden',signup_btn:'Konto erstellen',forgot:'Passwort vergessen?',reset_send_err:'Die Mail konnte gerade nicht verschickt werden. Das liegt an uns, nicht an dir. Bitte versuch es später nochmal.',reset_t:'Passwort zurücksetzen',reset_intro:'Kein Problem. Gib die E-Mail-Adresse deines Kontos ein, wir schicken dir einen Link.',reset_s1:'E-Mail eingeben und Link anfordern',reset_s2:'Mail öffnen und auf den neuesten Link tippen',reset_s3:'Neues Passwort festlegen, fertig',reset_btn:'Link senden',reset_sent_t:'Mail ist unterwegs',reset_sent_d:'Wenn es ein Konto mit {mail} gibt, kommt gleich eine Mail. Schau auch im Spam-Ordner. Öffne nur den neuesten Link, ältere werden ungültig.',reset_again:'Nochmal senden',reset_wait:'Nochmal senden in {n} s',reset_limit:'Gerade wurden zu viele Mails verschickt. Bitte versuch es in etwa einer Stunde nochmal.',reset_back:'Zurück zum Login',reset_open:'Passwort vergessen?',link_bad_t:'Link ungültig oder abgelaufen',link_bad_d:'Dieser Link funktioniert nicht mehr. Das passiert, wenn er älter ist oder schon ein neuerer verschickt wurde. Fordere einfach einen neuen an.',link_new:'Neuen Link anfordern',newpw_t:'Neues Passwort festlegen',newpw_l:'Neues Passwort (mind. 8 Zeichen)',newpw_l2:'Passwort wiederholen',newpw_btn:'Passwort speichern',newpw_ok:'Passwort geändert. Du bist eingeloggt.',newpw_mismatch:'Die Passwörter stimmen nicht überein.',newpw_need:'Öffne den Link aus der E-Mail „Passwort zurücksetzen“, um ein neues Passwort festzulegen.',change_pw:'Passwort ändern',reset_sent:'Wenn es ein Konto mit dieser E-Mail gibt, ist ein Link zum Zurücksetzen unterwegs.',
    signup_done:'Fast geschafft: Wir haben dir eine E-Mail geschickt. Klick auf den Link darin, dann bist du angemeldet.',
    login_need:'Dafür musst du angemeldet sein.',to_login:'Anmelden oder registrieren',logout:'Abmelden',
    terms:'Mit der Registrierung bestätigst du, dass du mindestens 18 Jahre alt bist.',age_ok:'Ich bin mindestens 18 Jahre alt.',
    err_generic:'Das hat nicht geklappt. Bitte versuch es noch einmal.',err_login:'E-Mail oder Passwort stimmt nicht, oder die E-Mail ist noch nicht bestätigt.',
    err_handle:'Dieser Nutzername ist schon vergeben.',err_handle_fmt:'Nutzername: 3 bis 30 Zeichen, nur a–z, 0–9, Punkt und Unterstrich.',err_pw:'Das Passwort braucht mindestens 8 Zeichen.',
    me_title:'Mein Profil',handle:'Nutzername',bio:'Über mich',bio_ph:'Was hörst du, wo tanzt du?',save:'Speichern',saved:'Gespeichert',soc_hint:'Socials verlinken',
    er_how:'So prüfen wir Bewertungen',er_t:'Wie war das Event?',er_none:'Noch keine Bewertungen für dieses Event.',er_write:'Event bewerten',er_login:'Melde dich an, um das Event zu bewerten.',er_only_go:'Bewerten kann, wer dabei war. Tipp auf „Ich war dort“.',er_closed:'Bewertungen sind bis 3 Wochen nach dem Event möglich.',er_lineup:'Line-up & Musik',er_safety:'Sicherheit',er_aware:'Awareness & Wohlfühlen',er_was_there:'War vor Ort',er_verified_n:'{n} vor Ort eingecheckt',er_rules:'Bewerte fair und aus eigener Erfahrung. Keine Namen von Türstehern oder Gästen. Clubs und Veranstalter sehen dein Feedback.',er_torate:'Wie war es? Jetzt bewerten',er_torate_sub:'Deine letzten Events. Dein Feedback hilft Clubs und Veranstaltern, besser zu werden.',was_there:'Ich war dort',was_there_on:'Du warst dort',ci_t:'Bist du gerade hier?',ci_sub:'Tipp auf „Ich bin da“. Wir prüfen einmal, ob du in der Nähe des Clubs bist. Deine Position wird dafür nur verglichen und nie gespeichert.',ci_btn:'Ich bin da',ci_done:'Eingecheckt',ci_done_sub:'Deine Bewertung bekommt später das Häkchen „War vor Ort“.',ci_busy:'Prüfe Standort …',ci_ok:'Eingecheckt! Viel Spaß.',ci_far:'Du scheinst nicht am Club zu sein (mehr als 400 m entfernt).',ci_notnow:'Einchecken geht nur während des Events.',ci_denied:'Ohne Standort-Freigabe geht Einchecken nicht.',ci_err:'Einchecken hat nicht geklappt.',note_review:'Wie war „{e}“? Bewerte das Event.',org_rating:'Bewertung aus {n} Events-Feedbacks',my_going:'Ich gehe hin',my_saved:'Merkliste',my_subs:'Meine Einträge',none_yet:'Noch nichts.',
    verif_t:'Artist-Verifizierung',verif_none:'Du bist DJ oder Live-Act? Beantrage die Verifizierung. Dann bekommst du das rote Häkchen.',
    verif_name:'Artist-Name',verif_links:'Belege (Links, eins pro Zeile)',verif_links_ph:'z. B. Resident-Advisor-Seite, offizielles Instagram, Booking-Agentur',
    verif_btn:'Verifizierung beantragen',verif_pending:'Antrag eingegangen. Wir prüfen dein Profil und melden uns.',verif_rejected:'Dein letzter Antrag wurde abgelehnt. Du kannst einen neuen stellen.',verif_ok:'Dein Profil ist verifiziert.',
    admin_t:'Admin',admin_open:'Admin-Bereich öffnen',adm_verif:'Verifizierungs-Anträge',adm_events:'Events in Prüfung',rev_unclear:'Prüf-Agent unsicher',rev_waiting:'Wartet auf Prüfung',rev_live:'online',rev_note:'Prüf-Agent',adm_reports:'Meldungen',approve:'Freigeben',reject:'Ablehnen',publish:'Veröffentlichen',done:'Erledigt',
    profile_nf:'Dieses Profil gibt es nicht.',report:'Melden',block:'Blockieren',blocked:'Blockiert. Ihr seht euch gegenseitig nicht mehr.',report_reason:'Grund',
    rr1:'Belästigung',rr2:'Spam oder Fake-Profil',rr3:'Gefährliches Verhalten',rr4:'Falsche Angaben',rr5:'Sonstiges',report_txt:'Was ist passiert? (optional)',report_send:'Meldung senden',report_sent:'Danke. Unser Team prüft die Meldung vertraulich.',
    safety_note:'Melden und Blockieren bleibt anonym.',upcoming_going:'Geht zu',
    add_event:'Event eintragen',new_title:'Event eintragen',new_sub:'Dein erstes Event prüfen wir kurz, danach gehen deine Events sofort online.',new_sub_live:'Als Promoter gehen deine Events sofort online.',tier_t:'Dein Konto',tier_raver:'Raver · kostenlos',tier_promoter:'Promoter · aktiv bis {d}',tier_admin:'Admin',tier_ended:'Dein Promoter-Abo ist am {d} abgelaufen.',pro_t:'Promoter werden',pro_lead:'Events eintragen geht mit einem Promoter-Konto. Als Raver bleibt alles andere kostenlos: Events finden, Crew suchen, chatten.',pro_b1:'Deine Events erscheinen für alle Raver in Liste, Karte und Suche.',pro_b2:'Dein erstes Event prüfen wir kurz, danach gehen neue Events sofort online.',pro_b3:'Kostenpflichtiges Abo. Preis und Rechnung bekommst du nach deiner Anfrage per E-Mail.',pro_org:'Name von Kollektiv, Label oder Veranstaltung',pro_web:'Website oder Social-Link (optional)',pro_note:'Nachricht an uns (optional)',pro_send:'Promoter-Konto anfragen',pro_sent:'Anfrage gesendet. Wir melden uns per E-Mail.',pro_pending:'Deine Anfrage ist eingegangen. Wir melden uns per E-Mail mit Preis und Rechnung.',pro_rejected:'Deine letzte Anfrage wurde abgelehnt. Du kannst eine neue stellen.',pro_need:'Events eintragen geht nur mit einem Promoter-Konto.',adm_pro:'Promoter-Anfragen',adm_pro_act:'Aktive Promoter',adm_m1:'1 Monat',adm_m12:'12 Monate',adm_plus1:'+1 Monat',adm_end:'Beenden',adm_until:'bis {d}',
    f_title:'Name des Events',f_venue:'Club',f_venue_missing:'Dein Club fehlt? Schreib es in den Namen, wir legen ihn an.',f_venue_search:'Club oder Stadt tippen …',f_venue_none:'Kein Club gefunden.',f_venue_n:'{n} Treffer, mit Pfeiltasten wählen',f_venue_sel:'Gewählt: {v}',f_date:'Datum',f_time:'Beginn',f_genres:'Genres',
    f_lineup:'Line-up (Namen mit Komma trennen)',f_link:'Link zu Tickets oder Flyer',f_nophone:'Auf dem Event gilt ein Foto- und Videoverbot',f_kind:'Art',f_submit:'Event einreichen',
    f_err:'Bitte Name, Club und Datum ausfüllen.',sub_ok_pub:'Event ist online.',sub_ok_pend:'Danke! Dein Event wird geprüft und erscheint danach.',f_review_hint:'Dein Event wird vor der Veröffentlichung kurz von uns geprüft. Danach ist es für alle sichtbar.',adm_by:'Eingetragen von {u}',
    set_search:'Einstellungen durchsuchen',set_none:'Nichts gefunden.',set_data:'Datenschutz & Daten',set_data_sub:'Daten herunterladen, Rechtliches, Konto löschen',set_help:'Hilfe',set_help_sub:'Kontakt und Probleme melden',set_export:'Deine Daten herunterladen',set_export_sub:'Eine JSON-Datei mit deinem Profil, Einstellungen, Zusagen, Follows, Bewertungen und Nachrichten.',set_export_busy:'Deine Daten werden gesammelt …',set_export_ok:'Datei gespeichert.',set_contact:'Kontakt per Mail',set_bug:'Problem melden',set_bug_sub:'Schreib uns, was nicht klappt, am besten mit Gerät und Browser.',set_bug_subj:'Problem in Rave Strngrs',set_on_n:'{n} von {m} an',logout_q:'Wirklich abmelden?',set_lang:'Sprache',
    footer:'Rave Strngrs · Beta · Event-Daten aus öffentlichen Quellen, ohne Gewähr. Club-Adressen und Positionen: © OpenStreetMap-Mitwirkende.',legal_t:'Rechtliches',privacy_p:'Datenschutz',terms_p:'Nutzungsbedingungen',imprint_p:'Impressum'
  },
  en:{
    nav_feed:'Feed',nav_explore:'Explore',nav_create:'New',nav_crew:'Crew',feed_stories:'This week',feed_demo:'Example',feed_demo_note:'Example posts from organizers: only here in the preview, not real.',feed_more:'Show more',feed_end:'You are all caught up.',feed_crewchat:'Event crew chat',
    ex_all:'All',ex_search:'Search events, clubs, artists, people',ex_clubs:'Clubs & organizers',ex_people:'People',ex_nohit:'Nothing found.',
    cr_t:'Create',cr_event:'Add an event',cr_event_d:'For organizers and promoters',cr_crew:'Find a crew',cr_crew_d:'Message people who are going too',cr_group:'Start a group',cr_group_d:'Group chat for you and your people',cr_post:'Write a post',
    crew_sub:'People going to the same events as you.',crew_find:'Find people',crew_sugg:'Going to your events too',crew_none:'Tap “I\'m going” on an event and you will see who else is coming.',
    pr_events:'Events',pr_going:'Going',pr_saved:'Saved',pr_more:'More',pr_share:'Share profile',pr_all:'Verification and submitted events',
    org_label:'Label',org_collective:'Collective',org_series:'Event series',org_promoter:'Promoter',org_festival:'Festival',by_org:'Hosted by',org_dates:'Next dates',org_none:'No dates with us right now. Follow and we will let you know.',org_next_n:'{n} dates',org_follow_toast:'We will let you know when new dates come up.',orgs_t:'Promoters, clubs & agencies',org_agency:'Booking agency',org_ig:'Promoter on Instagram',dir_sub:'All promoters, collectives, clubs, agencies and labels from our events. A to Z.',dir_tab_orgs:'Promoters & collectives',dir_tab_clubs:'Clubs',dir_tab_agency:'Booking agencies',dir_tab_label:'Labels',dir_club:'Club',dir_featured:'Featured',dir_busy:'Lots of dates right now',dir_search:'Search',dir_search_ph:'Name or city',dir_country:'Country',dir_type:'Type',dir_all:'All',dir_count:'{n} entries',dir_next:'Next event: {d}, {c}',dir_no_next:'No date with us right now',dir_agency_none:'No booking agencies listed yet. You are one? Write to us.',past_t:'Past events',past_none:'No past events with us yet.',art_search_ph:'Artist name',art_genre:'Genre',art_plays_in:'Plays in',art_saved_f:'Saved ({n})',art_count:'{n} artists',art_more:'use search to see all',art_kicker:'Artist',art_no_genre:'Genre unknown',art_unclaimed:'This profile comes from the line-ups of our events. Instagram and SoundCloud show up once the artist verifies their profile.',art_save:'Save',art_saved:'Saved',art_profile:'View profile',art_next:'Next gigs',art_none:'No gigs with us right now.',orgs_search:'e.g. UNREAL, 44 Label, Teletech',note_new_org:'New from {o}: {e}',follow:'Follow',following_btn:'Following',
    tagline:'Never rave alone again.',new_here:'New here? Create account',have_account:'Already in? Log in',skip:'Look around first',legal_hint:'By signing up you accept the terms and privacy policy.',
    loc_btn:'Find my city',loc_wait:'Finding your city …',loc_ok:'City: {c}',loc_far:'Nearest city with events: {c}',loc_fail:'Could not get your location. Just pick your city.',loc_denied:'Location not allowed. You can pick the city instead.',loc_none:'Your device cannot provide a location.',
    followers_l:'Followers',following_l:'Following',write_dm:'Message',
    edit_profile:'Edit profile',
    av_t:'Profile picture', av_pick:'Choose photo', av_change:'Change photo', av_del:'Remove', av_hint:'JPG or PNG. Cropped to a square.', av_busy:'Uploading …', av_ok:'Profile picture saved', av_gone:'Profile picture removed', av_err:'Could not upload the photo', av_add:'Add profile picture',
    crew_group:'Crew group',crew_group_join:'Join crew group',leave_group:'Leave group',send_to_chat:'Send to chat',sent_ok:'Sent.',event_msg:'shared an event',event_gone:'Event no longer available',members_n:'{n} members',open:'Open',invite_t:'Invite friends',invite_sub:'Anyone who joins through your link lands straight in a chat with you.',invite_msg:'Join me on Rave Strngrs and let’s go raving together 🖤',invite_n:'{n} joined via your link',qr_t:'Your QR code',qr_sub:'Show it at the club: scan, join, and you are in a chat.',copy_link:'Copy link',
    highlight:'Highlight',
    settings:'Settings',set_account:'Account',set_privacy:'Privacy',set_session:'Session',set_email:'Change email',set_email_hint:'We send a confirmation link to the new address. It only changes after you click it.',set_email_sent:'Check your inbox and confirm the new address.',reset_rate:'Too many emails were sent just now. Please try again in an hour.',set_notify_tickets:'Ticket alert',set_notify_tickets_sub:'When tickets for saved events come out',set_notify_new:'New dates',set_notify_new_sub:'When clubs you follow add events',set_notify_reminder:'Reminder',set_notify_reminder_sub:'The day before your events',set_dm_open:'Messages from everyone',set_dm_open_sub:'Off: only people you already chat with can reach you',set_going_visible:'“I’m going” public',set_going_visible_sub:'Others see that you go (applies to new ones)',set_blocked:'Blocked people',set_blocked_none:'You have not blocked anyone.',unblock:'Unblock',
    signup_exists:'This email already has an account. Log in or use “Forgot password?”.',
    alarm_set:'Ticket alert',alarm_on:'Ticket alert on',alarm_note:'No tickets yet? Turn on the ticket alert and we will tell you as soon as they are out.',alarm_toast:'Ticket alert on. We will let you know when tickets are out.',get_tix:'Tickets',inbox_t:'Notifications',inbox_empty:'Nothing here yet. Save events or follow clubs and we will tell you here when tickets drop or new dates are added.',note_tickets:'Tickets are out: {e}',note_new:'New at {v}: {e}',note_rem:'Tomorrow: {e}',inbox_note:'Push notifications to your phone arrive with the app. Until then everything lands here.',
    nav_home:'Home',nav_events:'Events',nav_map:'Map',nav_artists:'Artists',nav_connect:'Chats',nav_me:'Profile',
    home_hi:'What’s up',inst_t:'Rave Strngrs as an app',inst_sub:'Add it to your home screen and it opens like a normal app.',inst_btn:'Install',inst_ios:'On iPhone: tap Share at the bottom, then “Add to Home Screen”.',inst_x:'Later',ride_t:'Ride share',ride_sub:'Driving there with free seats, or looking for a ride? Message the driver directly and split the fuel costs.',ride_from:'Leaving from',ride_when:'Departure',ride_seats:'Free seats',ride_note:'Note (optional)',ride_note_ph:'e.g. Back around 6am, split fuel',ride_offer:'Offer a ride',ride_none:'No rides yet. Driving there? Offer seats.',ride_login:'Log in to see and offer rides.',ride_line:'{from} → {to}',ride_seats_n:'{n} seats free',ride_seat_1:'1 seat free',ride_open:'+ Offer a ride',ride_mine:'Your ride',del_t:'Delete account',del_sub:'Permanently deletes your profile, plans, crew posts, messages and reviews. This cannot be undone.',del_btn:'Delete account permanently',del_q:'Really delete? Type DELETE to confirm.',del_word:'DELETE',del_done:'Your account was deleted.',crew_find:'Find a crew',crew_find_sub:'Going alone or room in your group? Say who you are. Others can message you directly.',crew_ph:'e.g. Two of us from Neukölln, looking for people for pre-drinks and going together',crew_post:'Post',crew_del:'Delete',crew_none:'Nobody is looking yet. Be the first.',crew_login:'Log in to see who is still looking for people for this night.',crew_mine:'Your post',msg_btn:'Message',chats:'Chats',chats_none:'No chats yet. Message people at an event under “Find a crew”.',chat_ph:'Message …',send:'Send',chat_today:'Today',chat_yday:'Yesterday',chat_profile:'View profile',chat_opts:'Options',send_heart:'Send a heart',stk_t:'Stickers',gif_t:'GIFs',tray_open:'Stickers, GIFs and events',tray_x:'Close',gif_ph:'Search GIPHY',gif_note:'GIF search runs through GIPHY (USA). Your IP address and search term are sent to GIPHY.',gif_tap:'Tap to load GIF',gif_tap_sub:'Loads from GIPHY (USA)',gif_none:'No GIFs found.',gif_err:'GIFs are not loading right now.',gif_by:'Powered by GIPHY',gif_prev:'GIF',stk_prev:'Sticker',stk_bin_da:'I’m here',stk_wo:'Where are you?',stk_bar:'Meet at the bar',stk_floor:'Floor now',stk_after:'Afterhour?',stk_wasser:'Water?',stk_akku:'Battery dead',stk_raus:'I’m outside',stk_garderobe:'Cloakroom',stk_bahn:'First train?',stk_home:'Home safe ✓',stk_bass:'Bass!!!',chat_start:'Say hi 👋',chat_safety:'Meet in public places first and only share what you want to share.',rate_limited:'Too many messages, wait a moment.',unread_n:'{n} new',chat_with:'Chat with {n}',you_:'You',block_q:'Block {n}? You will no longer see or message each other.',crew_cnt:'{n} looking for people',pick_kicker:'Welcome',pick_t:'Where do you rave?',pick_sub:'Pick your city and we show you what is on there first. You can change it any time at the top.',pick_other:'Other city',pick_all:'All of Germany',crew_t:'Who is coming?',crew_sub:'Send the event to your group. Whoever says yes sees who else is going.',crew_wa:'Share on WhatsApp',crew_more:'Share …',crew_copy:'Copy link',crew_msg:'Coming along? 🖤',crew_going:'{n} already going',adm_refs:'Sources (30 days)',adm_refs_sub:'Visits via shared links and new accounts per source.',ref_visits:'Visits',ref_signups:'Accounts',home_hi_name:'What’s up, {n}',home_sub:'Your weekend, news from the scene and what is new.',home_city:'City',home_all:'Everywhere',
    home_weekend:'Your weekend',home_today:'Today and tomorrow',home_weekend_none:'Nothing listed here for this weekend yet.',home_all_events:'All events',
    home_remind:'You are going',home_new:'New in the app',home_news:'News',home_ticker:'From the scene',home_kicker:'Techno · Germany · Tonight',ticker_note:'Headlines from Groove, Mixmag and DJ Mag. Tap to read the article on the magazine’s site.',
    no_posts:'No posts yet.',post_write:'Write a post',post_title:'Headline',post_body:'Text',post_link:'Link (optional)',post_publish:'Publish',post_done:'Post is live',
    kind_news:'Editorial',kind_artist:'Artist',kind_club:'Club',home_artists:'Discover verified artists',ago_now:'just now',ago_min:'{n} min ago',ago_h:'{n} h ago',ago_d:'{n} days ago',ago_1d:'yesterday',
    banner:'Beta: events from public calendars (no guarantee). Accounts are real.',
    grp_tag:'Group',rv_t:'Find ravers',rv_ph:'Name or @handle',rv_none:'Nobody found.',rv_min:'Type at least 2 characters.',grp_new:'New group',grp_name:'Group name',grp_pick:'Pick people',grp_create:'Create group',grp_need:'Give the group a name and pick at least one person.',grp_add:'Add people',grp_added:'{n} added',grp_rename:'Rename',grp_rename_q:'New group name',grp_members:'Members',grp_fol:'People you follow',grp_sel:'Selected',remove_x:'Remove {n}',seen:'Seen',seen_n:'Seen by {n}',react:'React',react_with:'React with {e}',ice_t:'Icebreakers',ice_1:'Which club is your favourite right now?',ice_2:'Who do you really want to see live?',ice_3:'Peak time or afterhours?',ice_4:'Who are you going with? Room in your crew?',ice_ev:'You are going to {e} too? Let’s go together!',common_t:'You are both going to',dm_closed:'This person is not taking new messages right now.',conn_say:'Going too. Say hi!',new_msg_from:'New message from {n}',verified_a:'verified',nav_aria:'Main menu',lang_aria:'Language',upd_new:'New version available.',upd_reload:'Reload',loading:'Loading …',load_err:'Could not load the data. Check your connection and reload.',retry:'Reload',
    events_title:'Raves in Germany',events_sub:'Find nights, DJs and people who are heading there too.',
    search:'Search',search_ph:'Event, club or DJ',city:'City',all_cities:'All cities',when:'When',
    when_all:'Any date',when_week:'Next 7 days',when_month:'Next 30 days',genre_all:'All genres',
    type_all:'All',type_club:'Club nights',type_fest:'Festivals & open airs',fest_tag:'Festival',fest_note:'All confirmed festivals in Germany and Europe for the coming months. In the regular calendar they show up about two months ahead.',kind_event_site:'Festival and event grounds',kind_seasonal:'Open air, in season only',kind_note:'Shows on the map only when something is coming up here.',f_end:'End (optional, for multi-day events)',
    n_events:'{n} events',none_found:'No events found. Try fewer filters.',going_n:'{n} from the community',
    back:'Back',date:'Date',time:'Starts',venue:'Venue',tba:'see source',lineup:'Line-up',and_more:'and {n} more',
    lineup_tba:'The line-up is not announced yet or we do not have it. Check the source.',
    banner_by:'Banner',
    who_goes:"Who's going",nobody:'Nobody from the community yet. Be the first.',login_to_see:"Log in to see who's going.",
    go:"I'm going",going:"You're going",save_ev:'Save',saved_ev:'Saved',fr_n:'{n} of your people',fr_going:'Your people going',home_friends:'Your people are going',home_foryou:'For you',foryou_note:'Events by artists and clubs you follow.',foryou_empty:'Follow artists and clubs and their dates will show up here.',new_badge:'New',n_new:'{n} new since your last visit',following:'Following',follow_club:'Follow club',followed_club:'You follow this club',push_note:'Push notifications arrive with the phone app. Until then, new dates show up under “For you” on Home.',cd_in:'In {t}',cd_live:'Happening now',cd_h:'{h} h {m} min',cd_d:'{d} d {h} h',tix_t:'Tickets',tix_available:'Tickets available',tix_few:'Only a few tickets left',tix_sold_out:'Sold out',tix_unknown:'Ticket status unknown',tix_shop:'Tickets at the ticket shop',tix_price:'Price',tix_official:'Official ticket shop',tix_resale_off:'Official resale',tix_swap:'TicketSwap: tickets for {v}',tix_swap_note:'TicketSwap is a fan-to-fan marketplace with buyer protection. The link shows all listings for this club, pick your date there. Not every event is traded on TicketSwap. We are not affiliated with TicketSwap.',scam_t:'Watch out for ticket scams',scam_1:'Never pay strangers via PayPal “Friends & Family”, bank transfer or gift cards. That money is gone.',scam_2:'Screenshots or PDFs of tickets can be sold many times. Only an official name transfer to you is safe.',scam_3:'Pressure (“today only”, “pay fast”) is usually a scam.',scam_4:'Buy through official shops or platforms with buyer protection.',rr6:'Ticket scam',f_price:'Price (e.g. €15–20)',f_tstatus:'Ticket status',share_more:'',login_why:'Afterwards you continue right where you were.',no_rating:'No rating yet',route:'Directions',close:'Close',map_fail:'The map cannot be loaded on this device. All places are listed below.',rev_t:'Ratings',rev_none:'No ratings yet. Be the first!',rev_write:'Rate this club',rev_edit:'Edit your rating',rev_overall:'Overall',rev_sound:'Sound',rev_crowd:'Crowd',rev_door:'Door & entry',rev_safety:'Awareness & safety',rev_body:'What should others know? (optional)',rev_send:'Save rating',rev_saved:'Thanks for your rating!',rev_need_star:'Please give at least an overall rating.',rev_login:'Log in to rate this club.',rev_n:'{n} ratings',rev_one:'1 rating',rev_rules:'Rate fairly and from your own experience. No names of door staff or guests.',pop_hint:'Tap for details',gcal:'Add to Google Calendar',share:'Share',copied:'Link copied',tickets:'Tickets & info',show_map:'Show on map',
    nophone_t:'No photos or video',nophone_d:'The organiser states a no-photo, no-video rule. Phones stay in your pocket. Connect before and after.',
    source_t:'Source',source_note:'Please check time, line-up and price with the organiser.',report_ev:'Report wrong details',
    aware_t:'Awareness & safety',aware_d:'If you or someone else is not okay: talk to the awareness team, security or bar staff. In an emergency call 112.',aware_team:'Awareness on site: {x}',
    pending:'Under review',no_event:'This event does not exist (any more).',
    rules_t:'Rules & info',r_phone:'Phones & photos',r_door:'Door',r_age:'Age',r_access:'Accessibility',r_aware:'Awareness',not_set:'Not provided by the club yet',photo_ban:'No photos, phone cameras get taped at the door',
    upcoming:'Upcoming events',open_club:'Club page',no_club:'This club does not exist.',
    map_title:'Map',map_sub:'All clubs and events at a glance. Hover a dot with the mouse or tap it on your phone for a preview.',
    only_events:'Only places with events',venues_t:'All places',ev_one:'1 event',ev_many:'{n} events',pick_marker:'Tap a marker to see events and details.',
    summary_map:'{v} places with {e} events in the chosen period.',no_ev_here:'No events at this place in the chosen period.',
    approx:'Approximate position',zoom_in:'Zoom in',zoom_out:'Zoom out',zoom_reset:'All of Germany',loc_me:'My location',leg_ev:'With events',leg_none:'No events',zero:'no events',
    artists_title:'Artists',artists_sub:'All DJs and live acts from the line-ups of our events. The red tick means verified profile.',
    no_artists:'No verified artists yet. You play? Request verification in your profile.',verified:'Verified artist',
    m_search:'Search',m_search_l:'Search chats, people and messages',m_new:'New message',m_req:'Requests',m_req_n:'Requests ({n})',m_req_t:'Message requests',m_req_sub:'Messages from people you do not follow. They only see that you have read them once you accept.',m_req_none:'No requests.',m_req_banner:'{n} wants to message you. You do not follow them.',m_req_hint:'Only after you accept will they see that you have read their messages.',m_accept:'Accept',m_decline:'Delete',m_arch:'Archive',m_arch_n:'Archive ({n})',m_arch_none:'Nothing archived.',m_f_all:'All',m_f_groups:'Groups',m_f_empty:'Nothing here right now.',m_filter:'Filter chats',m_pin:'Pin',m_pin_sub:'Stays at the top of your chat list.',m_unpin:'Unpin',m_mute:'Mute',m_mute_sub:'No alerts and no counter for this chat.',m_unmute:'Unmute',m_archive:'Archive',m_unarchive:'Unarchive',m_archived:'Archived',m_delete:'Delete chat',m_delete_q:'Delete chat? The history only disappears for you.',m_deleted:'Chat deleted',m_markread:'Mark as read',m_opts:'Options for {n}',m_pinned:'Pinned',m_muted:'Muted',m_online:'Active now',m_active:'Active {t} ago',m_typing:'typing …',m_typing_n:'{n} is typing …',m_reply:'Reply',m_reply_to:'Replying to {n}',m_you_self:'yourself',m_copy:'Copy',m_fwd:'Forward',m_fwd_t:'Forward to',m_fwded:'Forwarded',m_edit:'Edit',m_editing:'Edit message',m_edited:'Edited',m_unsend:'Unsend',m_unsend_q:'Unsend this message for everyone?',m_unsent:'Message unsent',m_report:'Report',m_report_grp:'Report group',m_sent:'Sent',m_sending:'Sending …',m_img:'Photo',m_img_send:'Send photo',m_img_open:'View photo',m_img_err:'The photo could not be sent.',m_voice:'Voice message',m_voice_rec:'Record voice message',m_rec_del:'Delete recording',m_cam:'Camera',m_voice_play:'Play',m_voice_pause:'Pause',m_voice_no:'Recording does not work here: the browser cannot do it or the microphone is blocked.',m_rec_on:'Recording',m_cancel:'Cancel',m_info:'Chat details',m_media:'Shared photos',m_find:'Search in chat',m_find_none:'Nothing found.',m_people:'People',m_msgs:'Messages',m_sugg:'Suggested', m_empty_t:'No chats yet', m_empty_p:'This is where you message ravers, for example people going to the same event as you.', m_find_ravers:'Find ravers',m_find_short:'Find ravers',m_req_short:'Requests', m_sugg_ev:'Also going to your events', m_goes_too:'also going to {e}', m_say_hi:'Say hi', m_hint:'Tip: press and hold a chat to pin, mute or archive it.', m_hint_ok:'Got it',m_events:'Events',m_ev_none:'Save events or say “I am going” and you can share them here.',m_notif_t:'Browser notifications',m_notif_on:'Turn on',m_notif_sub:'So you also see new messages while Rave Strngrs is open in the background.',m_notif_ok:'Notifications are on.',m_notif_denied:'Notifications are blocked in your browser. You can allow them in the site settings.',m_new_photo:'sent a photo',m_new_voice:'sent a voice message',m_crew:'Your crew',m_jump:'Go to the original message',m_quote_gone:'Message no longer available',m_msg_opts:'Message options',m_more:'More',
    set_notify_messages:'New messages',set_notify_messages_sub:'Alert for new messages. Muted chats and requests stay quiet.',set_show_activity:'Show activity status',set_show_activity_sub:'People you chat with can see when you are active. If it is off, you will not see theirs either.',set_read_receipts:'Send read receipts',set_read_receipts_sub:'Others see “Seen” when you have read their message.',
    connect_title:'Chats',connect_sub:'Find ravers, follow them and message them.',conn_ev_t:'Going to your events',conn_fol_t:'You follow',conn_fol_none:'You are not following anyone yet. Search above or follow people from your events.',conn_all:'See all',conn_next_t:'Your next events',conn_n:'{n} others are going. Say hi!',conn_n1:'{n} is going too. Say hi!',conn_n0:'Nobody else yet. Start the event group and invite people!',conn_grp:'Event group',conn_noev:'Mark events with “I am going”. Then you will see who else is going and can say hi right away.',conn_toev:'Discover events',msg_hi:'👋 Say hi',news_t:'News',read_all:'Mark all as read',news_empty:'Nothing new yet. New messages, new followers and updates about your events land here.',note_follow:'{n} started following you',news_dm:'{p} sent you a message',news_dm_n:'{p} sent you {n} messages',news_grp:'{n} new messages in {g}',someone:'Someone',unread:'Unread',connect_login:'Log in and mark events with "I\'m going" to see who else is going.',
    connect_none:'Nobody else at your events yet. Mark more events or invite friends.',goes_to:'going to',
    chat_soon:'Ride shares are listed on each event.',
    login_t:'Log in',signup_t:'Sign up',email:'Email',password:'Password',pw_hint:'At least 8 characters',display_name:'Display name',
    login_btn:'Log in',signup_btn:'Create account',forgot:'Forgot password?',reset_send_err:'We couldn’t send the email right now. That’s on us, not you. Please try again later.',reset_t:'Reset password',reset_intro:'No problem. Enter the email of your account and we will send you a link.',reset_s1:'Enter your email and request the link',reset_s2:'Open the email and tap the newest link',reset_s3:'Set a new password, done',reset_btn:'Send link',reset_sent_t:'Email is on its way',reset_sent_d:'If an account with {mail} exists, an email is coming. Check your spam folder too. Only open the newest link, older ones stop working.',reset_again:'Send again',reset_wait:'Send again in {n} s',reset_limit:'Too many emails were sent just now. Please try again in about an hour.',reset_back:'Back to login',reset_open:'Forgot password?',link_bad_t:'Link invalid or expired',link_bad_d:'This link does not work any more. That happens when it is older or a newer one was sent. Just request a new one.',link_new:'Request a new link',newpw_t:'Set a new password',newpw_l:'New password (min. 8 characters)',newpw_l2:'Repeat password',newpw_btn:'Save password',newpw_ok:'Password changed. You are logged in.',newpw_mismatch:'The passwords do not match.',newpw_need:'Open the link from the reset password email to set a new password.',change_pw:'Change password',reset_sent:'If an account with this email exists, a reset link is on its way.',
    signup_done:'Almost there: we sent you an email. Click the link in it and you are logged in.',
    login_need:'You need to be logged in for this.',to_login:'Log in or sign up',logout:'Log out',
    terms:'By signing up you confirm that you are at least 18 years old.',age_ok:'I am at least 18 years old.',
    err_generic:'That did not work. Please try again.',err_login:'Email or password is wrong, or the email is not confirmed yet.',
    err_handle:'This username is taken.',err_handle_fmt:'Username: 3 to 30 characters, only a–z, 0–9, dot and underscore.',err_pw:'The password needs at least 8 characters.',
    me_title:'My profile',handle:'Username',bio:'About me',bio_ph:'What do you listen to, where do you dance?',save:'Save',saved:'Saved',soc_hint:'Link your socials',
    er_how:'How we check ratings',er_t:'How was the event?',er_none:'No ratings for this event yet.',er_write:'Rate this event',er_login:'Log in to rate this event.',er_only_go:'Only people who were there can rate. Tap “I was there”.',er_closed:'Ratings are possible up to 3 weeks after the event.',er_lineup:'Line-up & music',er_safety:'Safety',er_aware:'Awareness & comfort',er_was_there:'Was there',er_verified_n:'{n} checked in on site',er_rules:'Rate fairly and from your own experience. No names of door staff or guests. Clubs and promoters see your feedback.',er_torate:'How was it? Rate now',er_torate_sub:'Your recent events. Your feedback helps clubs and promoters get better.',was_there:'I was there',was_there_on:'You were there',ci_t:'Are you here right now?',ci_sub:'Tap “I’m here”. We check once whether you are near the club. Your position is only compared for this and never stored.',ci_btn:'I’m here',ci_done:'Checked in',ci_done_sub:'Your rating will get the “Was there” tick later.',ci_busy:'Checking location …',ci_ok:'Checked in! Have fun.',ci_far:'You don’t seem to be at the club (more than 400 m away).',ci_notnow:'Check-in only works during the event.',ci_denied:'Check-in needs location access.',ci_err:'Check-in didn’t work.',note_review:'How was “{e}”? Rate the event.',org_rating:'Rating from {n} event reviews',my_going:"I'm going",my_saved:'Saved',my_subs:'My submissions',none_yet:'Nothing yet.',
    verif_t:'Artist verification',verif_none:'Are you a DJ or live act? Request verification to get the red tick.',
    verif_name:'Artist name',verif_links:'Proof (links, one per line)',verif_links_ph:'e.g. Resident Advisor page, official Instagram, booking agency',
    verif_btn:'Request verification',verif_pending:"Request received. We'll check your profile and get back to you.",verif_rejected:'Your last request was declined. You can send a new one.',verif_ok:'Your profile is verified.',
    admin_t:'Admin',admin_open:'Open admin area',adm_verif:'Verification requests',adm_events:'Events under review',rev_unclear:'Review agent unsure',rev_waiting:'Waiting for review',rev_live:'live',rev_note:'Review agent',adm_reports:'Reports',approve:'Approve',reject:'Reject',publish:'Publish',done:'Done',
    profile_nf:'This profile does not exist.',report:'Report',block:'Block',blocked:'Blocked. You no longer see each other.',report_reason:'Reason',
    rr1:'Harassment',rr2:'Spam or fake profile',rr3:'Dangerous behaviour',rr4:'Wrong details',rr5:'Other',report_txt:'What happened? (optional)',report_send:'Send report',report_sent:'Thanks. Our team reviews the report confidentially.',
    safety_note:'Reporting and blocking are anonymous.',upcoming_going:'Going to',
    add_event:'Add event',new_title:'Add an event',new_sub:'We quickly check your first event, after that your events go live right away.',new_sub_live:'As a promoter, your events go live right away.',tier_t:'Your account',tier_raver:'Raver · free',tier_promoter:'Promoter · active until {d}',tier_admin:'Admin',tier_ended:'Your promoter subscription ended on {d}.',pro_t:'Become a promoter',pro_lead:'Adding events needs a promoter account. Everything else stays free for ravers: finding events, finding a crew, chatting.',pro_b1:'Your events show up for all ravers in the list, on the map and in search.',pro_b2:'We quickly check your first event, after that new events go live right away.',pro_b3:'Paid subscription. You get the price and an invoice by email after your request.',pro_org:'Name of your collective, label or event',pro_web:'Website or social link (optional)',pro_note:'Message to us (optional)',pro_send:'Request promoter account',pro_sent:'Request sent. We will get back to you by email.',pro_pending:'We got your request. We will email you the price and an invoice.',pro_rejected:'Your last request was declined. You can send a new one.',pro_need:'Adding events needs a promoter account.',adm_pro:'Promoter requests',adm_pro_act:'Active promoters',adm_m1:'1 month',adm_m12:'12 months',adm_plus1:'+1 month',adm_end:'End',adm_until:'until {d}',
    f_title:'Event name',f_venue:'Club',f_venue_missing:'Your club is missing? Put it in the name, we will add it.',f_venue_search:'Type a club or city …',f_venue_none:'No club found.',f_venue_n:'{n} results, use the arrow keys to pick',f_venue_sel:'Selected: {v}',f_date:'Date',f_time:'Start',f_genres:'Genres',
    f_lineup:'Line-up (separate names with commas)',f_link:'Link to tickets or flyer',f_nophone:'This event has a no-photo, no-video rule',f_kind:'Type',f_submit:'Submit event',
    f_err:'Please fill in name, club and date.',sub_ok_pub:'Event is live.',sub_ok_pend:'Thanks! Your event will be checked and then appear.',f_review_hint:'We quickly check your event before it goes live. After that everyone can see it.',adm_by:'Added by {u}',
    set_search:'Search settings',set_none:'Nothing found.',set_data:'Privacy & data',set_data_sub:'Download data, legal, delete account',set_help:'Help',set_help_sub:'Contact and report problems',set_export:'Download your data',set_export_sub:'A JSON file with your profile, settings, plans, follows, reviews and messages.',set_export_busy:'Collecting your data …',set_export_ok:'File saved.',set_contact:'Contact by email',set_bug:'Report a problem',set_bug_sub:'Tell us what does not work, ideally with device and browser.',set_bug_subj:'Problem in Rave Strngrs',set_on_n:'{n} of {m} on',logout_q:'Log out now?',set_lang:'Language',
    footer:'Rave Strngrs · Beta · Event data from public sources, no guarantee. Club addresses and positions: © OpenStreetMap contributors.',legal_t:'Legal',privacy_p:'Privacy policy',terms_p:'Terms of use',imprint_p:'Imprint'
  }
};

/* ---------- Static lists ---------- */
var CITIES=[
  {name:'Berlin',lat:52.520,lon:13.405},{name:'Hamburg',lat:53.551,lon:9.994},{name:'München',lat:48.137,lon:11.576},
  {name:'Köln',lat:50.938,lon:6.960},{name:'Frankfurt',lat:50.111,lon:8.682},{name:'Stuttgart',lat:48.776,lon:9.183},
  {name:'Düsseldorf',lat:51.228,lon:6.774},{name:'Leipzig',lat:51.340,lon:12.373},{name:'Dresden',lat:51.050,lon:13.737},
  {name:'Karlsruhe',lat:49.007,lon:8.404},{name:'Hannover',lat:52.376,lon:9.732},{name:'Nürnberg',lat:49.452,lon:11.077},{name:'Bremen',lat:53.079,lon:8.802},
  {name:'Dortmund',lat:51.514,lon:7.465},{name:'Essen',lat:51.456,lon:7.012},{name:'Münster',lat:51.960,lon:7.626},{name:'Mannheim',lat:49.488,lon:8.466},
  {name:'Freiburg',lat:47.999,lon:7.842},{name:'Augsburg',lat:48.371,lon:10.898},{name:'Würzburg',lat:49.792,lon:9.953},{name:'Erfurt',lat:50.978,lon:11.029},
  {name:'Rostock',lat:54.092,lon:12.099},{name:'Kassel',lat:51.312,lon:9.479},{name:'Magdeburg',lat:52.121,lon:11.628}
];
var GENRES=['Techno','Hard Techno','Acid','Trance','House','Minimal','Drum & Bass','Electronic'];
var SOC=[['instagram','Instagram','https://instagram.com/'],['soundcloud','SoundCloud','https://soundcloud.com/'],['ra','Resident Advisor','https://ra.co/dj/'],['spotify','Spotify',null],['mixcloud','Mixcloud','https://www.mixcloud.com/'],['tiktok','TikTok','https://www.tiktok.com/@']];
var RULE_KEYS=['phone','door','age','access','aware'];
/* Festivals and temporary places appear this many days before they start and disappear once they are over. */
var LEAD_DAYS=60;
var RULE_LABEL={phone:'r_phone',door:'r_door',age:'r_age',access:'r_access',aware:'r_aware'};

/* ---------- State ---------- */
var VENUES=[], EVENTS=[], PAST=[]; /* PAST: vorbei, letzte 14 Tage (für Bewertungen) */
function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function lsSet(k,v){ try{ if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} }
var SAVED_CITY=lsGet('rs-city');
var S={
  lang:(navigator.language||'de').slice(0,2)==='de'?'de':'en',
  q:'',city:SAVED_CITY||'',genre:'',when:'all',type:'',onlyEvents:false,homeCity:SAVED_CITY,
  map:null,mapSel:null,mapHash:null,
  ready:false,loadErr:false,
  user:null,me:null,going:[],saved:[],counts:{},verif:null,follow:[],vfollow:[],attRows:[],lastSeen:null,
  authTab:'login',authMsg:'',authErr:''
};
var cache={att:{},profile:{},artists:null,connect:null,subs:null,admin:null,home:null,reviews:{},crew:{},rides:{},chats:null,chat:{}};

/* ---------- Helpers ---------- */
function t(k,v){ var s=(T[S.lang][k]!=null?T[S.lang][k]:k); if(v){ for(var x in v){ s=s.split('{'+x+'}').join(v[x]); } } return s; }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function locale(){ return S.lang==='de'?'de-DE':'en-GB'; }
var BERLIN=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function berlinParts(d){ var o={}; BERLIN.formatToParts(d).forEach(function(p){ o[p.type]=p.value; }); return {date:o.year+'-'+o.month+'-'+o.day,time:o.hour+':'+o.minute}; }
function berlinToISO(date,time){
  var a=date.split('-').map(Number), b=(time||'22:00').split(':').map(Number);
  var guess=Date.UTC(a[0],a[1]-1,a[2],b[0],b[1]);
  var p=berlinParts(new Date(guess)), pd=p.date.split('-').map(Number), pt=p.time.split(':').map(Number);
  var asUTC=Date.UTC(pd[0],pd[1]-1,pd[2],pt[0],pt[1]);
  return new Date(guess-(asUTC-guess)).toISOString();
}
var TODAY=berlinParts(new Date()).date;
function dayNum(iso){ var a=iso.split('-').map(Number); return Date.UTC(a[0],a[1]-1,a[2])/86400000; }
function offOf(date){ return Math.round(dayNum(date)-dayNum(TODAY)); }
function dayOf(off){ var a=TODAY.split('-').map(Number); return new Date(a[0],a[1]-1,a[2]+off); }
function isoOf(off){ var d=dayOf(off); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function fmtMonth(d){ return d.toLocaleDateString(locale(),{month:'short'}).replace('.',''); }
function fmtDow(d){ return d.toLocaleDateString(locale(),{weekday:'short'}).replace('.',''); }
function fmtLong(d){ return d.toLocaleDateString(locale(),{weekday:'long',day:'numeric',month:'long'}); }
function fmtShort(d){ return d.toLocaleDateString(locale(),{weekday:'short',day:'numeric',month:'short'}); }
function hue(n){ var h=0; for(var i=0;i<n.length;i++){ h=(h*31+n.charCodeAt(i))%360; } return h; }
function initials(n){ var p=String(n||'?').trim().split(/\s+/); return (p[0][0]+(p[1]?p[1][0]:'')).toUpperCase(); }
function av(p,size){ var name=p&&typeof p==='object'?p.display_name:p, url=p&&typeof p==='object'?p.avatar_url:null;
  return '<span class="av" style="--h:'+hue(name||'?')+';--s:'+(size||40)+'px" aria-hidden="true">'+(url?'<img src="'+esc(url)+'" alt="" loading="lazy">':'')+esc(initials(name))+'</span>'; }
var VB='<svg class="vb" viewBox="0 0 24 24" role="img" aria-label="verified"><circle cx="12" cy="12" r="11" fill="#e4262e"/><path d="M7 12.5l3.2 3.2L17 9" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function host(u){ try{ return new URL(u).hostname.replace(/^www\./,''); }catch(e){ return u; } }
function safeUrl(u){ return /^https?:\/\//i.test(u||'')?u:null; }
var VIDX={}, EIDX={}; /* id -> venue / event, built in loadBase */
function venue(id){ return VIDX[id]||null; }
function evt(id){ return EIDX[id]||null; }
function genreTags(g){ return g.map(function(x){ return '<span class="tag">'+esc(x)+'</span>'; }).join(' '); }
function isTemporary(e){ var v=venue(e.v); return e.type==='festival'||(v&&v.kind!=='club'); }
function upcoming(e){ if(e.endOff<0) return false; if(isTemporary(e)&&e.off>LEAD_DAYS) return false; return true; }
function inWindow(e){ if(!upcoming(e)&&!(S.type==='festival'&&e.endOff>=0&&isTemporary(e))) return false; if(S.when==='week'&&e.off>7) return false; if(S.when==='month'&&e.off>30) return false; return true; }
function sortedEvents(){ return EVENTS.slice().sort(function(a,b){ return a.off-b.off||(a.time||'').localeCompare(b.time||''); }); }
function has(arr,x){ return arr.indexOf(x)>-1; }
var toastTimer;
function toast(msg){ var el=document.getElementById('toast'); el.textContent=msg; el.className='show'; clearTimeout(toastTimer); toastTimer=setTimeout(function(){ el.className=''; },2600); }
function data(p){ return p.then(function(r){ if(r.error) throw r.error; return r.data; }); }
function fail(err){ if(window.console) console.error(err); toast(t('err_generic')); }
var AUTHED=false;
function needLogin(){ if(S.user) return false; if(!AUTHED) return true; /* session not restored yet: wait, the auth callback re-renders */ try{ sessionStorage.setItem('rs-after',location.hash||'#home'); }catch(e){} toast(t('login_need')); location.hash='#login'; return true; }
function after(){ try{ return sessionStorage.getItem('rs-after'); }catch(e){ return null; } }
function buzz(){ try{ if(navigator.vibrate) navigator.vibrate(12); }catch(e){} }
function followsP(id){ for(var i=0;i<S.follow.length;i++){ if(S.follow[i].id===id) return S.follow[i]; } return null; }
function friendsAt(eid){ if(!S.user||!S.follow.length) return []; var out=[]; S.attRows.forEach(function(a){ if(a.event_id===eid){ var f=followsP(a.profile_id); if(f) out.push(f); } }); return out; }
function forYou(e){
  if(!S.user) return false;
  if(has(S.vfollow,e.v)) return true;
  for(var i=0;i<S.follow.length;i++){ var f=S.follow[i]; if(has(e.lineupIds,f.id)) return true; if(f.role==='artist'&&has(e.lineupLc,String(f.display_name).toLowerCase())) return true; }
  return false;
}
function isNew(e){ return S.lastSeen&&e.createdAt&&e.createdAt>S.lastSeen; }
function cdText(e){
  var st=new Date(e.startsAt).getTime(), en=e.endsAt?new Date(e.endsAt).getTime():st+12*3600e3, now=Date.now();
  if(now>=st&&now<=en) return t('cd_live');
  if(now>st) return '';
  var m=Math.floor((st-now)/60000), d=Math.floor(m/1440), h=Math.floor((m%1440)/60);
  if(m>4*1440) return '';
  return t('cd_in',{t:d?t('cd_d',{d:d,h:h}):t('cd_h',{h:h,m:m%60})});
}
function cdHTML(e){ var x=e.time?cdText(e):''; return x?'<span class="cd" data-cd="'+e.id+'">'+esc(x)+'</span>':''; }
function tixTag(e){ return e.tstatus==='sold_out'?' <span class="tag hot">'+t('tix_sold_out')+'</span>':(e.tstatus==='few'?' <span class="tag hot">'+t('tix_few')+'</span>':''); }
function emptyBox(txt){ return '<div class="empty" style="margin-top:0">'+txt+'</div>'; }
function loadingBox(){ return '<p class="sub" aria-busy="true">'+t('loading')+'</p>'; }
/* Laden fehlgeschlagen: Hinweis + Knopf, der nur die fehlgeschlagenen Teile neu lädt */
function errBox(){ return '<div class="empty" role="alert">'+t('load_err')+'<div class="row" style="justify-content:center;margin-top:12px"><button type="button" class="btn small" data-act="retry">'+t('retry')+'</button></div></div>'; }

/* ---------- Data loading ---------- */
function mapEvent(r){
  var p=berlinParts(new Date(r.starts_at)), pe=r.ends_at?berlinParts(new Date(r.ends_at)):null;
  var lus=(r.event_lineup||[]).slice().sort(function(a,b){ return a.position-b.position; }), lu=lus.map(function(x){ return x.name; });
  return {id:r.id,title:r.title,v:r.venue_id,date:p.date,time:r.time_known?p.time:null,off:offOf(p.date),endDate:pe?pe.date:null,endOff:pe?Math.max(offOf(pe.date),offOf(p.date)):offOf(p.date),genres:r.genres||[],
    lineup:lu.length?lu:null,more:r.lineup_more||0,nophone:r.no_phone,src:safeUrl(r.source_url),ticket:safeUrl(r.ticket_url),
    type:r.kind==='club'?'club':'festival',status:r.status,createdBy:r.created_by,createdAt:r.created_at,startsAt:r.starts_at,endsAt:r.ends_at,
    img:safeUrl(r.image_url),imgCredit:r.image_credit||null,price:r.price_text||null,tstatus:r.ticket_status||null,resale:safeUrl(r.resale_url),lineupIds:lus.map(function(x){ return x.artist_id; }).filter(Boolean),lineupLc:lu.map(function(x){ return x.toLowerCase(); })};
}
function mapVenue(r){ return {id:r.id,name:r.name,city:r.city,addr:r.address,lat:r.lat,lon:r.lon,approx:r.approx,kind:r.kind||'club',rules:r.rules||{}}; }
var RATINGS={};
function loadRatings(){ return data(sb.from('venue_ratings').select('*')).then(function(r){ RATINGS={}; r.forEach(function(x){ RATINGS[x.venue_id]=x; }); }).catch(function(){}); }
function loadBase(){
  var since=berlinToISO(isoOf(-14),'00:00');   /* a little back, so festivals that are still running are included */
  return Promise.all([
    data(sb.from('venues').select('id,name,city,address,lat,lon,approx,kind,rules')),
    data(sb.from('events').select('id,venue_id,title,starts_at,ends_at,created_at,time_known,kind,genres,no_phone,ticket_url,source_url,lineup_more,status,created_by,price_text,ticket_status,resale_url,image_url,image_credit,event_lineup(position,name,artist_id)').eq('status','published').gte('starts_at',since).order('starts_at',{ascending:true}))
  ]).then(function(res){
    VENUES=res[0].map(mapVenue).filter(function(v){ return !(v.rules&&v.rules.hidden); }); /* hidden = checked: not a club */
    VIDX={}; VENUES.forEach(function(v){ VIDX[v.id]=v; });
    var allEv=res[1].map(mapEvent).filter(function(e){ return venue(e.v); });
    EVENTS=allEv.filter(function(e){ return e.endOff>=0; }); PAST=allEv.filter(function(e){ return e.endOff<0; });
    EIDX={}; allEv.forEach(function(e){ EIDX[e.id]=e; });
    S.ready=true; S.loadErr=false;
    loadRatings().then(function(){ if(S.ready) render(false); });
    loadCrewCounts(); loadOrgs(); loadFeaturedVenues(); autoLocate();
  }).catch(function(err){ if(window.console) console.error(err); S.loadErr=true; });
}

var CREWN={};
/* ---------- Organizers: labels, collectives, event series (DB 024) ---------- */
var ORGS=[], EVORG={}; S.orgFollow=[];
function loadOrgs(){
  return Promise.all([sb.rpc('organizer_list'),sb.from('event_organizers').select('event_id,organizer_id')]).then(function(r){
    ORGS=(r[0]&&r[0].data)||[]; EVORG={}; ((r[1]&&r[1].data)||[]).forEach(function(x){ (EVORG[x.event_id]=EVORG[x.event_id]||[]).push(x.organizer_id); });
    if(S.ready) render(false); }).catch(function(){});
}
function orgById(id){ for(var i=0;i<ORGS.length;i++) if(ORGS[i].id===id) return ORGS[i]; return null; }
function orgBySlug(sl){ for(var i=0;i<ORGS.length;i++) if(ORGS[i].slug===sl) return ORGS[i]; return null; }
function orgsOf(eid){ return (EVORG[eid]||[]).map(orgById).filter(Boolean); }
function orgIgBtn(e){ /* Instagram vom Veranstalter (DB 035 organizers.socials) */
  var o=orgsOf(e.id).filter(function(x){ return x.socials&&x.socials.instagram; })[0]; if(!o) return '';
  var ig=String(o.socials.instagram), url=safeUrl(ig)||'https://instagram.com/'+ig.replace(/^@/,'');
  return '<a class="btn" href="'+esc(url)+'" target="_blank" rel="noopener nofollow" title="'+esc(o.name)+'">'+t('org_ig')+' ↗</a>'; }
function orgChips(e){ var os=orgsOf(e.id); if(!os.length) return '';
  return '<div class="chips orgchips" style="margin-top:10px"><span class="sub" style="margin:0 6px 0 0">'+t('by_org')+'</span>'+os.map(function(o){ return '<a class="chip" href="#org-'+esc(o.slug)+'">'+esc(o.name)+'</a>'; }).join('')+'</div>'; }
/* ---------- Verzeichnis: Veranstalter, Clubs, Agenturen, Labels (DB 024 + 035) ---------- */
/* Land steckt bei Orten außerhalb Deutschlands im Stadtnamen, z. B. „Amsterdam (NL)“ */
function cityCC(city){ var m=/^(.*?)\s*\(([A-Z]{2})\)$/.exec(city||''); return m?{city:m[1],cc:m[2]}:{city:city||'',cc:'DE'}; }
var CC_N={DE:['Deutschland','Germany'],NL:['Niederlande','Netherlands'],BE:['Belgien','Belgium'],FR:['Frankreich','France'],ES:['Spanien','Spain'],IT:['Italien','Italy'],GB:['Großbritannien','United Kingdom'],HR:['Kroatien','Croatia'],RS:['Serbien','Serbia'],AU:['Australien','Australia'],AT:['Österreich','Austria'],CH:['Schweiz','Switzerland'],PL:['Polen','Poland'],CZ:['Tschechien','Czechia'],DK:['Dänemark','Denmark']};
function ccName(cc){ var n=CC_N[cc]; return n?n[S.lang==='de'?0:1]:cc; }
var DIR_TABS=[['orgs',['collective','series','promoter','festival']],['clubs',null],['agency',['agency']],['label',['label']]];
var ORGEV=null, ORGEV_N=-1;
function orgEvents(id){ /* kommende Events je Veranstalter, einmal pro Datenstand berechnet */
  if(!ORGEV||ORGEV_N!==EVENTS.length+ORGS.length){ ORGEV={}; ORGEV_N=EVENTS.length+ORGS.length;
    sortedEvents().forEach(function(e){ if(!upcoming(e)) return; (EVORG[e.id]||[]).forEach(function(oid){ (ORGEV[oid]=ORGEV[oid]||[]).push(e); }); }); }
  return ORGEV[id]||[];
}
function nextTxt(e){ if(!e) return t('dir_no_next'); var v=venue(e.v); return t('dir_next',{d:fmtShort(dayOf(e.off)),c:v?cityCC(v.city).city:''}); }
var FEATV={};
function loadFeaturedVenues(){ /* DB 035; ohne 035 einfach leer */
  data(sb.from('venues').select('id').gt('featured_until',new Date().toISOString())).then(function(r){ FEATV={}; r.forEach(function(x){ FEATV[x.id]=1; }); if(location.hash.indexOf('#orgs')===0) render(false); }).catch(function(){}); }
function dirEntries(tab){
  if(tab==='clubs') return VENUES.filter(function(v){ return v.kind==='club'; }).map(function(v){
    var evs=sortedEvents().filter(function(e){ return e.v===v.id&&upcoming(e); }), cc=cityCC(v.city);
    return {name:v.name,type:t('dir_club'),kind:'club',city:cc.city,cc:cc.cc,next:evs[0],n:evs.length,href:'#club-'+v.id,featured:!!FEATV[v.id]}; });
  var kinds=DIR_TABS.filter(function(x){ return x[0]===tab; })[0][1];
  return ORGS.filter(function(o){ return kinds.indexOf(o.kind)>=0; }).map(function(o){
    var evs=orgEvents(o.id), v=evs[0]?venue(evs[0].v):null, cc=cityCC(v?v.city:'');
    return {name:o.name,type:t('org_'+o.kind),kind:o.kind,city:v?cc.city:'',cc:v?cc.cc:'',next:evs[0],n:evs.length,href:'#org-'+o.slug,featured:!!o.featured,id:o.id}; });
}
function dirLetter(n){ var c=String(n||'').trim().charAt(0).toUpperCase(); c=c.normalize?c.normalize('NFD').charAt(0):c; return /[A-Z]/.test(c)?c:'#'; }
function dirCard(x){
  return '<a class="dcard" href="'+esc(x.href)+'"><div class="grow"><strong>'+esc(x.name)+'</strong><p>'+esc(x.type)+(x.city?' · '+esc(x.city)+(x.cc&&x.cc!=='DE'?' ('+esc(ccName(x.cc))+')':''):'')+'</p><p class="dnext">'+esc(nextTxt(x.next))+'</p></div>'+
    (x.n?'<span class="tag hot">'+t('org_next_n',{n:x.n})+'</span>':'')+'</a>';
}
function viewOrgs(){
  var D=S.dir=S.dir||{tab:'orgs',q:'',cc:'',city:'',kind:''};
  var all=dirEntries(D.tab), q=D.q.trim().toLowerCase();
  var ccs={}, cities={}, kinds={}; all.forEach(function(x){ if(x.cc) ccs[x.cc]=1; if(x.city&&(!D.cc||x.cc===D.cc)) cities[x.city]=1; kinds[x.kind]=1; });
  var list=all.filter(function(x){ return (!q||x.name.toLowerCase().indexOf(q)>=0||x.city.toLowerCase().indexOf(q)>=0)&&(!D.cc||x.cc===D.cc)&&(!D.city||x.city===D.city)&&(!D.kind||x.kind===D.kind); })
    .sort(function(a,b){ return a.name.localeCompare(b.name,'de',{sensitivity:'base'}); });
  /* Karussell: hervorgehobene Einträge (Promoter-Abo); sonst die mit den meisten Terminen */
  var feat=all.filter(function(x){ return x.featured; }), featLabel=t('dir_featured');
  if(!feat.length){ feat=all.filter(function(x){ return x.n; }).sort(function(a,b){ return b.n-a.n; }); featLabel=t('dir_busy'); }
  var car=feat.length?'<div class="sec"><p class="kicker">'+featLabel+'</p><div class="carousel">'+feat.slice(0,10).map(function(x){
    return '<a class="ccard" href="'+esc(x.href)+'"><span class="ckind">'+esc(x.type)+'</span><strong>'+esc(x.name)+'</strong><span class="cnext">'+esc(nextTxt(x.next))+'</span></a>'; }).join('')+'</div></div>':'';
  var tabs='<div class="dirtabs" role="tablist">'+DIR_TABS.map(function(x){ return '<button type="button" role="tab" class="chip" data-act="dirtab" data-id="'+x[0]+'" aria-selected="'+(D.tab===x[0])+'" aria-pressed="'+(D.tab===x[0])+'">'+t('dir_tab_'+x[0])+'</button>'; }).join('')+'</div>';
  var opt=function(val,label,cur){ return '<option value="'+esc(val)+'"'+(val===cur?' selected':'')+'>'+esc(label)+'</option>'; };
  var filters='<div class="filters dirf">'+
    '<div class="field"><label for="dir-q">'+t('dir_search')+'</label><input id="dir-q" type="search" autocomplete="off" value="'+esc(D.q)+'" placeholder="'+esc(t('dir_search_ph'))+'"></div>'+
    '<div class="field"><label for="dir-cc">'+t('dir_country')+'</label><select id="dir-cc">'+opt('',t('dir_all'),D.cc)+Object.keys(ccs).sort().map(function(c){ return opt(c,ccName(c),D.cc); }).join('')+'</select></div>'+
    '<div class="field"><label for="dir-city">'+t('city')+'</label><select id="dir-city">'+opt('',t('dir_all'),D.city)+Object.keys(cities).sort(function(a,b){ return a.localeCompare(b,'de'); }).map(function(c){ return opt(c,c,D.city); }).join('')+'</select></div>'+
    (Object.keys(kinds).length>1?'<div class="field"><label for="dir-kind">'+t('dir_type')+'</label><select id="dir-kind">'+opt('',t('dir_all'),D.kind)+Object.keys(kinds).map(function(k){ return opt(k,t('org_'+k),D.kind); }).join('')+'</select></div>':'')+
    '</div>';
  var body='', cur='';
  list.forEach(function(x){ var L=dirLetter(x.name); if(L!==cur){ if(cur) body+='</div>'; cur=L; body+='<h3 class="dletter" id="dl-'+L+'">'+L+'</h3><div class="dgrid">'; } body+=dirCard(x); });
  if(cur) body+='</div>';
  var letters=list.length>12?'<nav class="azbar" aria-label="A–Z">'+list.map(function(x){ return dirLetter(x.name); }).filter(function(l,i,a){ return a.indexOf(l)===i; }).map(function(l){ return '<a href="#orgs" data-act="dirjump" data-id="'+l+'">'+l+'</a>'; }).join('')+'</nav>':'';
  var empty=D.tab==='agency'&&!all.length?emptyBox(t('dir_agency_none')):emptyBox(t('none_found'));
  return '<a class="back" href="#events">← '+t('nav_events')+'</a><h1>'+t('orgs_t')+'</h1><p class="sub">'+t('dir_sub')+'</p>'+tabs+car+filters+
    '<p class="count">'+t('dir_count',{n:list.length})+'</p>'+letters+'<div class="dirlist">'+(list.length?body:empty)+'</div>';
}
/* Vergangene Events nachladen (BASE hat nur die letzten 14 Tage) */
var PASTQ={};
function pastHTML(key,query){
  var p=PASTQ[key];
  if(p===undefined){ PASTQ[key]='loading';
    query().then(function(rows){ PASTQ[key]=rows; render(false); }).catch(function(){ PASTQ[key]=[]; }); p='loading'; }
  if(p==='loading') return loadingBox();
  if(!p.length) return emptyBox(t('past_none'));
  return '<div class="pastl">'+p.map(function(r){ var v=venue(r.venue_id), d=new Date(r.starts_at), e=evt(r.id);
    var inner='<span class="pd">'+esc(d.toLocaleDateString(locale(),{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Berlin'}))+'</span><strong>'+esc(r.title)+'</strong><span class="pv">'+esc(v?v.name+' · '+cityCC(v.city).city:'')+'</span>';
    return e?'<a class="prow" href="#event-'+r.id+'">'+inner+'</a>':'<div class="prow">'+inner+'</div>'; }).join('')+'</div>';
}
function pastEvRows(rows){ var now=Date.now(); return (rows||[]).filter(function(r){ var e=r&&evt(r.id); return r&&r.status==='published'&&new Date(r.starts_at).getTime()<now&&!(e&&upcoming(e)); }).sort(function(a,b){ return new Date(b.starts_at)-new Date(a.starts_at); }).slice(0,30); }
function orgSocialsHTML(o){ var h=socialsHTML(o.socials||{}), w=safeUrl(o.website);
  if(w) h+='<div class="socials"><a class="soc" href="'+esc(w)+'" target="_blank" rel="noopener nofollow"><em>Web</em>'+esc(w.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,''))+'</a></div>';
  return h; }
function viewOrg(sl){
  var o=orgBySlug(sl); if(!o) return ORGS.length?'<a class="back" href="#orgs">← '+t('orgs_t')+'</a>'+emptyBox(t('org_none')):loadingBox();
  var evs=orgEvents(o.id);
  var cities={}; evs.forEach(function(e){ cities[cityCC(venue(e.v).city).city]=1; });
  var on=has(S.orgFollow,o.id);
  var past=pastHTML('org'+o.id,function(){ return data(sb.from('event_organizers').select('events(id,title,starts_at,venue_id,status)').eq('organizer_id',o.id)).then(function(r){ return pastEvRows(r.map(function(x){ return x.events; })); }); });
  return '<a class="back" href="#orgs">← '+t('orgs_t')+'</a><p class="kicker">'+t('org_'+o.kind)+'</p><h1>'+esc(o.name)+'</h1>'+
    '<p class="sub">'+(evs.length?t('org_next_n',{n:evs.length})+(Object.keys(cities).length?' · '+esc(Object.keys(cities).slice(0,4).join(', ')):''):t('org_none'))+'</p>'+
    orgSocialsHTML(o)+
    '<div class="row" style="margin-top:14px"><button type="button" class="btn '+(on?'on':'primary')+'" data-act="orgfollow" data-id="'+o.id+'" aria-pressed="'+on+'">'+(on?'✓ '+t('following_btn'):'+ '+t('follow'))+'</button></div>'+
    orgRatingHTML(o)+
    '<div class="sec"><h2>'+t('org_dates')+'</h2>'+(evs.length?'<div class="list">'+evs.map(eventCard).join('')+'</div>':emptyBox(t('org_none')))+'</div>'+
    '<div class="sec"><h2>'+t('past_t')+'</h2>'+past+'</div>';
}
function loadCrewCounts(){
  return sb.rpc('crew_counts').then(function(r){ if(r&&r.error) throw r.error; CREWN={}; ((r&&r.data)||[]).forEach(function(x){ CREWN[x.event_id]={c:x.crew||0,r:x.rides||0}; }); if(S.ready) render(false); }).catch(function(){});
}
function loadMine(){
  if(!S.user){ S.tier=null; S.checkins=[]; S.myEvRev=[]; S.me=null; S.going=[]; S.saved=[]; S.alarms=[]; S.notes=[]; updateBell(); S.counts={}; S.verif=null; S.follow=[]; S.vfollow=[]; S.attRows=[]; return Promise.resolve(); }
  var uid=S.user.id;
  return Promise.all([
    data(sb.from('profiles').select('*').eq('id',uid).maybeSingle()),
    data(sb.from('attendance').select('event_id,profile_id')),
    data(sb.from('bookmarks').select('event_id,remind').eq('profile_id',uid)),
    data(sb.from('artist_verifications').select('id,status,created_at').eq('profile_id',uid).order('created_at',{ascending:false}).limit(1)),
    data(sb.from('follows').select('artist,profiles!follows_artist_fkey(id,handle,display_name,avatar_url,verified,role)').eq('follower',uid)),
    data(sb.from('venue_follows').select('venue_id').eq('profile_id',uid))
  ]).then(function(r){
    S.me=r[0];
    loadTier();
    S.counts={}; S.going=[];
    r[1].forEach(function(a){ S.counts[a.event_id]=(S.counts[a.event_id]||0)+1; if(a.profile_id===uid) S.going.push(a.event_id); });
    S.saved=r[2].map(function(b){ return b.event_id; });
    S.alarms=r[2].filter(function(b){ return b.remind; }).map(function(b){ return b.event_id; });
    data(sb.from('organizer_follows').select('organizer_id').eq('profile_id',uid)).then(function(x){ S.orgFollow=x.map(function(y){ return y.organizer_id; }); }).catch(function(){});
    loadInbox(); loadSettings(); BLOCKS=null;
    data(sb.from('checkins').select('event_id').eq('profile_id',uid)).then(function(x){ S.checkins=x.map(function(y){ return y.event_id; }); }).catch(function(){});
    data(sb.from('reviews').select('event_id').eq('author',uid)).then(function(x){ S.myEvRev=x.map(function(y){ return y.event_id; }).filter(Boolean); }).catch(function(){});
    S.verif=r[3][0]||null;
    S.follow=r[4].map(function(x){ return x.profiles; }).filter(Boolean);
    S.vfollow=r[5].map(function(x){ return x.venue_id; });
    S.attRows=r[1];
  }).catch(fail);
}
/* ---------- Ticket alert + notifications (DB 021) ---------- */
S.alarms=[]; S.notes=[];
/* Ticket-Alarm nur, wenn man gerade wirklich keine Tickets kaufen kann */
function needsAlarm(e){ return !e.ticket||e.tstatus==='sold_out'; }
/* Preise stehen auf Deutsch auf den Club-Seiten; für Englisch übersetzen ("VVK ab 35 €" -> "Presale from €35") */
function priceTxt(p){ if(!p||S.lang==='de') return p||'';
  var w=[[/\bVorverkauf\b/gi,'Presale'],[/\bVVK\b/gi,'Presale'],[/\bAbendkasse\b/gi,'At the door'],[/\bAK\b/gi,'Door'],[/\bEintritt frei\b/gi,'Free entry'],[/\bkostenlos\b/gi,'free'],[/\berm(ä|ae)(ß|ss)igt\b/gi,'reduced'],[/\bab\b/gi,'from'],[/\bbis\b/gi,'until'],[/\bUhr\b/gi,'']];
  w.forEach(function(x){ p=p.replace(x[0],x[1]); });
  return p.replace(/(\d+)(?:,(\d{1,2}))?\s?€/g,function(m,a,b){ return '€'+a+(b?'.'+b:''); }).replace(/\s{2,}/g,' ').trim(); }
function alarmBtn(e,primary){ var on=has(S.alarms,e.id);
  return '<button type="button" class="btn'+(on?' on':(primary?' primary':''))+'" data-act="alarm" data-id="'+e.id+'" aria-pressed="'+on+'">'+(on?'🔔 ✓ '+t('alarm_on'):'🔔 '+t('alarm_set'))+'</button>'; }
function tixCta(e){ var st=e.tstatus||'unknown';
  if(e.ticket&&st!=='sold_out') return '<a class="btn primary" href="'+esc(e.ticket)+'" target="_blank" rel="noopener">'+t('get_tix')+' ↗</a>';
  if(st==='sold_out') return '<a class="btn primary" href="'+esc(swapUrl(e))+'" target="_blank" rel="noopener nofollow">TicketSwap ↗</a>';
  return alarmBtn(e,true); }
function unreadNotes(){ return S.notes.filter(function(n){ return !n.read_at; }).length; }
/* Neuigkeiten = Benachrichtigungen (DB 021/034) + ungelesene Chats aus my_chats2 (privat, Event-Gruppen, eigene Gruppen).
   Nichts doppelt gespeichert: Chat-Hinweise kommen direkt aus den vorhandenen Ungelesen-Zählern. */
function unreadChats(){ return Array.isArray(cache.chats)?cache.chats.filter(function(c){ return c.unread>0&&!c.muted&&!c.is_request; }):[]; }
function newsCount(){ return unreadNotes()+unreadChats().length; }
function badgeSet(el,n,label){ if(!el) return; el.hidden=!S.user; var c=el.querySelector('b'); c.textContent=n>9?'9+':String(n); c.hidden=!n; el.setAttribute('aria-label',label+(n?' ('+n+')':'')); }
function updateBell(){ badgeSet(document.getElementById('bell'),unreadNotes(),t('news_t')); badgeSet(document.getElementById('chatb'),badgeCount(),t('chats')); }
var NOTE_ACTOR=true, NOTESIG='';
function loadInbox(){ if(!S.user) return Promise.resolve();
  var cols='id,kind,event_id,venue_id,organizer_id,created_at,read_at';
  var q=function(c){ return data(sb.from('notifications').select(c).order('created_at',{ascending:false}).limit(50)); };
  /* actor_id kommt mit DB 034; ohne 034 läuft die alte Abfrage weiter */
  var p=NOTE_ACTOR?q(cols+',actor_id,actor:profiles!notifications_actor_id_fkey(handle,display_name,avatar_url)').catch(function(){ NOTE_ACTOR=false; return q(cols); }):q(cols);
  return p.then(function(r){ S.notes=r; updateBell(); var sig=JSON.stringify(r.map(function(n){ return [n.id,n.read_at]; }));
      if(sig!==NOTESIG){ NOTESIG=sig; if(location.hash==='#inbox'||location.hash==='#connect') render(false); } }).catch(function(){}); }
setInterval(function(){ if(S.user&&!document.hidden) loadInbox(); },60000);
function newsItems(){
  var items=S.notes.map(function(n){ var e=evt(n.event_id), v=venue(n.venue_id), ti=e?e.title:'…', a=n.actor||null;
    if(n.kind==='follow'){ var an=a?(a.display_name||('@'+a.handle)):t('someone');
      return {id:n.id,at:n.created_at,unread:!n.read_at,p:a||{display_name:an},txt:t('note_follow',{n:an}),href:a&&a.handle?'#u-'+a.handle:'#inbox'}; }
    var og=n.organizer_id?orgById(n.organizer_id):null; var txt=n.kind==='tickets'?t('note_tickets',{e:ti}):n.kind==='new_event'?(og?t('note_new_org',{o:og.name,e:ti}):t('note_new',{v:v?v.name:'',e:ti})):n.kind==='review'?t('note_review',{e:ti}):t('note_rem',{e:ti});
    var ic=n.kind==='tickets'?'🎟':n.kind==='new_event'?'✦':n.kind==='review'?'★':'⏰';
    return {id:n.id,at:n.created_at,unread:!n.read_at,ic:ic,txt:txt,href:e?'#event-'+e.id+(n.kind==='review'?'-rate':''):'#inbox'}; });
  unreadChats().forEach(function(c){ var nm=chatName(c), lb=c.last_body&&/^\[\[event:\d+\]\]$/.test(c.last_body)?t('event_msg'):(c.last_body||'');
    items.push({at:c.last_at||new Date().toISOString(),unread:true,chat:true,p:c.is_group?null:{display_name:nm,avatar_url:AVA[c.other_id]},ic:'💬',
      txt:c.is_group?t('news_grp',{n:c.unread,g:nm}):(c.unread>1?t('news_dm_n',{n:c.unread,p:nm}):t('news_dm',{p:nm})),
      sub:(c.is_group&&c.last_sender_name?c.last_sender_name+': ':'')+lb.slice(0,80),href:'#chat-'+c.conversation_id}); });
  return items.sort(function(a,b){ return new Date(b.at)-new Date(a.at); });
}
function newsHTML(items){
  return '<div class="notes">'+items.map(function(x){
    return '<a class="note'+(x.unread?' unread':'')+'" href="'+esc(x.href)+'"'+(x.id&&x.unread?' data-act="noteread" data-id="'+x.id+'"':'')+'>'+(x.p?av(x.p,36):'<span class="ic">'+x.ic+'</span>')+
      '<div class="grow"><strong>'+esc(x.txt)+'</strong>'+(x.sub?'<p class="nsub">'+esc(x.sub)+'</p>':'')+'<p>'+esc(ago(x.at))+'</p></div>'+(x.unread?'<span class="udot" aria-label="'+esc(t('unread'))+'"></span>':'')+'</a>'; }).join('')+'</div>';
}
function viewInbox(){
  if(!S.user) return viewLogin();
  if(cache.chats===null) loadChats();
  var items=newsItems(), n=newsCount();
  return '<a class="back" href="#connect">← '+t('connect_title')+'</a><h1>'+t('news_t')+'</h1>'+
    (n?'<div class="row"><button type="button" class="btn small" data-act="readall">✓ '+t('read_all')+'</button></div>':'')+
    '<div class="sec">'+(items.length?newsHTML(items):emptyBox(t('news_empty')))+'</div><p class="sub" style="font-size:0.8125rem">'+t('inbox_note')+'</p>';
}
/* Kompakt oben auf Connect: die neuesten Neuigkeiten */
function newsBoxHTML(){
  var items=newsItems(), n=newsCount(); if(!items.length) return '';
  return '<div class="sec newsbox"><div class="newsh"><h2>🔔 '+t('news_t')+(n?' <span class="tag hot">'+n+'</span>':'')+'</h2>'+
    (n?'<button type="button" class="btn small" data-act="readall">✓ '+t('read_all')+'</button>':'')+'</div>'+
    newsHTML(items.slice(0,4))+(items.length>4?'<div class="row" style="margin-top:8px"><a class="btn small" href="#inbox">'+t('conn_all')+'</a></div>':'')+'</div>';
}
function markNoteRead(id){ var n=S.notes.filter(function(x){ return x.id===id; })[0]; if(!n||n.read_at) return; n.read_at=new Date().toISOString(); updateBell();
  sb.from('notifications').update({read_at:n.read_at}).eq('id',id).then(function(){},function(){}); }
/* Alles gelesen: Benachrichtigungen + alle Chats (last_read_at, eigene Zeilen, cm_update) */
function markAllRead(){ if(!S.user) return; var now=new Date().toISOString();
  S.notes.forEach(function(n){ if(!n.read_at) n.read_at=now; });
  unreadChats().forEach(function(c){ c.unread=0; }); S.unread=0; updateBell(); updateTabDot(); render(false);
  sb.from('notifications').update({read_at:now}).is('read_at',null).then(function(){},function(){});
  sb.from('conversation_members').update({last_read_at:now}).eq('profile_id',S.user.id).then(function(){ refreshUnread(); },function(){}); }
function toggleAlarm(id){
  if(needLogin()) return;
  var on=has(S.alarms,id);
  if(on) S.alarms.splice(S.alarms.indexOf(id),1); else { S.alarms.push(id); if(!has(S.saved,id)) S.saved.push(id); }
  buzz(); render(false); if(!on) toast(t('alarm_toast'));
  data(sb.from('bookmarks').upsert({event_id:id,profile_id:S.user.id,remind:!on})).catch(function(err){ loadMine().then(function(){ render(false); }); fail(err); });
}

function resetCaches(){ cache={att:{},profile:{},artists:null,connect:null,subs:null,admin:null,home:null,reviews:{},crew:{},rides:{},chats:null,chat:{}}; EVR={}; FSTATS={}; FLIST={}; }

/* ---------- Shared pieces ---------- */
function whenOptions(){ return [['all','when_all'],['week','when_week'],['month','when_month']].map(function(w){ return '<option value="'+w[0]+'"'+(S.when===w[0]?' selected':'')+'>'+t(w[1])+'</option>'; }).join(''); }
function genreChips(){
  return '<button type="button" class="chip" data-act="genre" data-id="" aria-pressed="'+(S.genre==='')+'">'+t('genre_all')+'</button>'+
    GENRES.map(function(g){ return '<button type="button" class="chip" data-act="genre" data-id="'+esc(g)+'" aria-pressed="'+(S.genre===g)+'">'+esc(g)+'</button>'; }).join('');
}
function typeChips(){ return [['','type_all'],['club','type_club'],['festival','type_fest']].map(function(x){ return '<button type="button" class="chip" data-act="type" data-id="'+x[0]+'" aria-pressed="'+(S.type===x[0])+'">'+t(x[1])+'</button>'; }).join(''); }


/* ---------- install as app (PWA) ---------- */
var INSTALL_EVT=null;
function isStandalone(){ return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true; }
function isIOS(){ return /iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.MSStream; }
window.addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); INSTALL_EVT=e; if(location.hash===''||location.hash==='#home') render(false); });
window.addEventListener('appinstalled',function(){ INSTALL_EVT=null; lsSet('rs-inst','done'); render(false); });
/* Neue App-Version: sw.js übernimmt sofort (skipWaiting + clients.claim). Wechselt der Service Worker,
   während die Seite offen ist, läuft hier noch der alte Code -> Banner "Neue Version da – neu laden". */
function updBar(){
  if(!S.updAvail) return;
  var el=document.getElementById('upd');
  if(!el){ el=document.createElement('div'); el.id='upd'; el.className='upd'; el.setAttribute('role','status'); document.body.appendChild(el); }
  el.innerHTML='<span>'+t('upd_new')+'</span><button type="button" class="btn small primary" data-act="reload">'+t('upd_reload')+'</button>';
}
if('serviceWorker' in navigator&&location.protocol==='https:'){ window.addEventListener('load',function(){
  var hadCtrl=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',function(){ if(hadCtrl){ S.updAvail=true; updBar(); } hadCtrl=true; });
  navigator.serviceWorker.register('sw.js').then(function(reg){
    var check=function(){ reg.update().catch(function(){}); };
    document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible') check(); });
    setInterval(check,30*60*1000);
  }).catch(function(){});
}); }
function installHTML(){
  if(isStandalone()||lsGet('rs-inst')) return '';
  if(!INSTALL_EVT&&!isIOS()) return '';
  return '<div class="install"><div class="grow"><strong>'+t('inst_t')+'</strong><p>'+(INSTALL_EVT?t('inst_sub'):t('inst_ios'))+'</p></div>'+
    (INSTALL_EVT?'<button type="button" class="btn small primary" data-act="install">'+t('inst_btn')+'</button>':'')+
    '<button type="button" class="btn small" data-act="instx" aria-label="'+t('inst_x')+'">✕</button></div>';
}

/* ---------- sharing & where users come from ---------- */
function appBase(){ return location.origin+location.pathname; }
function shareMsg(e,ref){
  if(!e) return {title:'Rave Strngrs',text:'',url:appBase()};
  var v=venue(e.v), d=dayOf(e.off), n=S.counts[e.id]||0;
  var url=appBase()+'?ref='+ref+'#event-'+e.id;
  var line2=fmtLong(d)+(e.time?', '+e.time:'')+' · '+(v?v.name+', '+v.city:'');
  var text=t('crew_msg')+'\n'+e.title+'\n'+line2+(n>1?'\n'+t('crew_going',{n:n}):'');
  return {title:e.title,text:text,url:url};
}
function waUrl(e){ var m=shareMsg(e,'wa'); return 'https://wa.me/?text='+encodeURIComponent(m.text+'\n'+m.url); }
function copyText(x){
  if(navigator.clipboard) navigator.clipboard.writeText(x).then(function(){ toast(t('copied')); },function(){ toast(x); });
  else toast(x);
}
function setCity(c){ S.homeCity=c; S.city=c; lsSet('rs-city',c); }
/* "Meine Stadt" via GPS: asked once on tap, used only here on the device, never saved or sent. */
/* On every visit: if location is allowed, follow the city you are in (unless you picked one by hand).
   First visit: ask once. Position stays in the browser, nothing is stored or sent. */
function autoLocate(){
  if(!navigator.geolocation||lsGet('rs-city-manual')==='1') return;
  function go(){ navigator.geolocation.getCurrentPosition(function(pos){
      var c=nearestCity(pos.coords.latitude,pos.coords.longitude); if(c&&c!==S.city){ setCity(c); render(false); } },function(){},{enableHighAccuracy:false,timeout:12000,maximumAge:900000}); }
  var ask=function(){ if(lsGet('rs-loc-asked')==='1') return; lsSet('rs-loc-asked','1'); go(); };
  if(navigator.permissions&&navigator.permissions.query){
    navigator.permissions.query({name:'geolocation'}).then(function(st){ if(st.state==='granted') go(); else if(st.state==='prompt') ask(); }).catch(ask);
  } else ask();
}
function nearestCity(la,lo){ var best=null, bd=1e9;
  VENUES.forEach(function(v){ if(!EVENTS.some(function(e){ return e.v===v.id&&upcoming(e); })) return;
    var dx=(v.lon-lo)*Math.cos(la*Math.PI/180), dy=v.lat-la, d=dx*dx+dy*dy; if(d<bd){ bd=d; best=v; } });
  return best?best.city:null; }
function locateCity(){
  if(!navigator.geolocation){ toast(t('loc_none')); return; }
  toast(t('loc_wait'));
  navigator.geolocation.getCurrentPosition(function(pos){
    var la=pos.coords.latitude, lo=pos.coords.longitude, best=null, bd=1e9;
    VENUES.forEach(function(v){ if(!EVENTS.some(function(e){ return e.v===v.id&&upcoming(e); })) return;
      var dx=(v.lon-lo)*Math.cos(la*Math.PI/180), dy=v.lat-la, d=dx*dx+dy*dy; if(d<bd){ bd=d; best=v; } });
    if(!best){ toast(t('loc_fail')); return; }
    var km=Math.sqrt(bd)*111; setCity(best.city); lsSet('rs-city-manual',''); render(false);
    toast(km>60?t('loc_far',{c:best.city}):t('loc_ok',{c:best.city}));
  },function(err){ toast(err&&err.code===1?t('loc_denied'):t('loc_fail')); },{enableHighAccuracy:false,timeout:12000,maximumAge:600000});
}
var REF=(function(){
  var r=null;
  try{ r=new URLSearchParams(location.search).get('ref'); }catch(e){}
  r=r?String(r).toLowerCase().slice(0,40):null;
  if(r&&!/^[a-z0-9_-]+$/.test(r)) r=null;
  if(r){
    if(!lsGet('rs-ref')) lsSet('rs-ref',r);              /* first touch wins for signup attribution */
    var m=/^#event-(\d+)/.exec(location.hash||'');
    var key='rs-ref-seen-'+r+(m?'-'+m[1]:'');
    var seen=null; try{ seen=sessionStorage.getItem(key); sessionStorage.setItem(key,'1'); }catch(e){}
    if(!seen){ try{ sb.rpc('track_ref',{p_ref:r,p_event:m?+m[1]:null}).then(function(){},function(){}); }catch(e){} }
    try{ history.replaceState(null,'',location.pathname+location.hash); }catch(e){}
  }
  return lsGet('rs-ref');
})();
var MON=['JAN','FEB','MÄR','APR','MAI','JUN','JUL','AUG','SEP','OKT','NOV','DEZ'];
function flyerHTML(e){ var v=venue(e.v), d=new Date(e.date+'T12:00:00'), c=CREWN[e.id];
  return '<a class="flyer" href="#event-'+e.id+'"><div class="fd"><b>'+d.getDate()+'</b><span>'+esc(fmtDow(d).toUpperCase())+' · '+MON[d.getMonth()]+'</span></div>'+
    '<div class="fb"><small>'+t('highlight')+'</small><strong>'+esc(e.title)+'</strong><div class="fm"><span>'+esc(v.name)+(e.time?' · '+esc(e.time):'')+'</span>'+(e.price?'<span>'+esc(priceTxt(e.price))+'</span>':'')+'</div>'+
    (c&&c.c?'<em>'+t('crew_cnt',{n:c.c})+'</em>':'')+'</div></a>'; }
function eventCard(e){
  var d=dayOf(e.off), v=venue(e.v), n=S.counts[e.id]||0, fr=friendsAt(e.id);
  var tag=tixTag(e)+(e.status==='pending'?' <span class="tag hot">'+t('pending')+'</span>':'')+(e.type==='festival'?' <span class="tag">'+t('fest_tag')+'</span>':'')+(has(S.saved,e.id)?' <span class="stars" title="'+t('saved_ev')+'">★</span>':'');
  return '<a class="ev" href="#event-'+e.id+'"><div class="date"><em>'+esc(fmtDow(d))+'</em><b>'+d.getDate()+'</b><span>'+esc(fmtMonth(d))+'</span></div>'+
    '<div><h3>'+esc(e.title)+tag+'</h3><p class="meta">'+esc(v?v.name:'')+(v?' · '+esc(v.city):'')+(e.time?' · '+esc(e.time):'')+'</p><div class="chips">'+genreTags(e.genres)+'</div></div>'+
    '<div class="side">'+(isNew(e)&&forYou(e)?'<span class="newb">'+t('new_badge')+'</span>':'')+cdHTML(e)+(fr.length?'<span class="fr">'+t('fr_n',{n:fr.length})+'</span>':'')+(CREWN[e.id]&&CREWN[e.id].c?'<span class="crewb">'+t('crew_cnt',{n:CREWN[e.id].c})+'</span>':'')+(n?'<span>'+(has(S.going,e.id)?'✓ ':'')+t('going_n',{n:n})+'</span>':'')+'</div></a>';
}
function socialsHTML(soc){
  var items=SOC.filter(function(s){ return soc&&soc[s[0]]; });
  if(!items.length) return '';
  return '<div class="socials">'+items.map(function(s){
    var val=String(soc[s[0]]), url=safeUrl(val)||(s[2]?s[2]+val.replace(/^@/,''):null);
    var inner='<em>'+esc(s[1])+'</em>'+esc(val.replace(/^https?:\/\/(www\.)?/,''));
    return url?'<a class="soc" href="'+esc(url)+'" target="_blank" rel="noopener nofollow">'+inner+'</a>':'<span class="soc">'+inner+'</span>';
  }).join('')+'</div>';
}
function gcalUrl(e){
  var v=venue(e.v), dates;
  function f(x){ return x.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'; }
  if(e.time){ var st=new Date(berlinToISO(e.date,e.time)); dates=f(st)+'/'+f(new Date(st.getTime()+6*3600000)); }
  else dates=e.date.replace(/-/g,'')+'/'+isoOf(e.off+1).replace(/-/g,'');
  var details=(e.lineup?'Line-up: '+e.lineup.join(', ')+'\n':'')+(e.src||'');
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(e.title)+'&dates='+dates+'&location='+encodeURIComponent(v.name+', '+(v.addr||v.city))+'&details='+encodeURIComponent(details);
}
function ruleVal(x){ return x==='photo_ban'?t('photo_ban'):x; }
function swapUrl(e){
  /* direct TicketSwap event page if we have one, otherwise search the venue: full event titles rarely match TicketSwap's search */
  if(e.resale&&/^https:\/\/(www\.)?ticketswap\.[a-z.]+\//i.test(e.resale)) return e.resale;
  var v=venue(e.v); return 'https://www.ticketswap.com/search?query='+encodeURIComponent(v?v.name:e.title);
}
function scamHTML(){ return '<div class="warn" role="note"><b>⚠ '+t('scam_t')+'</b><ul><li>'+t('scam_1')+'</li><li>'+t('scam_2')+'</li><li>'+t('scam_3')+'</li><li>'+t('scam_4')+'</li></ul></div>'; }
function ticketsHTML(e){
  var st=e.tstatus||'unknown', off=e.ticket||e.src;
  if(st==='unknown'&&e.ticket) st='shop'; /* Shop-Link da, Status unbekannt */
  var head='<div class="tix tix-'+st+'"><span class="tix-dot" aria-hidden="true"></span><strong>'+t('tix_'+st)+'</strong>'+(e.price?'<span class="tix-price">'+t('tix_price')+': '+esc(priceTxt(e.price))+'</span>':'')+'</div>';
  var links='<div class="row" style="margin-top:12px">'+(off?'<a class="btn'+(st!=='sold_out'?' primary':'')+'" href="'+esc(off)+'" target="_blank" rel="noopener">'+t('tix_official')+' ↗</a>':'')+
    (e.resale?'<a class="btn" href="'+esc(e.resale)+'" target="_blank" rel="noopener">'+t('tix_resale_off')+' ↗</a>':'')+
    '<a class="btn" href="'+esc(swapUrl(e))+'" target="_blank" rel="noopener nofollow">'+esc(t('tix_swap',{v:(venue(e.v)||{}).name||''}))+' ↗</a></div><p class="sub" style="font-size:0.8125rem">'+t('tix_swap_note')+'</p>';
  return head+(needsAlarm(e)?'<p class="sub" style="margin-top:12px">'+t('alarm_note')+'</p><div class="row">'+alarmBtn(e,false)+'</div>':'')+links+scamHTML();
}
function awareHTML(v){ var a=v&&v.rules&&v.rules.aware; return '<div class="nophone" style="margin-top:0"><div>'+t('aware_d')+(a?'<br><b>'+esc(t('aware_team',{x:a}))+'</b>':'')+'</div></div>'; }
function reportForm(kind,id,uid,snip){
  var reasons=[['rr1','harass'],['rr2','spam'],['rr6','scam'],['rr3','violence'],['rr4','wrong_info'],['rr5','other']].map(function(k){ return '<option value="'+k[1]+'">'+t(k[0])+'</option>'; }).join('');
  return '<details class="more"><summary>'+(kind==='event'?t('report_ev'):kind==='group'?t('m_report_grp'):t('report'))+'</summary><form class="form" data-form="report" data-kind="'+kind+'" data-id="'+esc(id)+'"'+(uid?' data-uid="'+esc(uid)+'"':'')+(snip?' data-snip="'+esc(String(snip).slice(0,500))+'"':'')+' style="margin-top:8px">'+
    '<div class="field"><label for="rp-r">'+t('report_reason')+'</label><select id="rp-r" name="reason">'+reasons+'</select></div>'+
    '<div class="field"><label for="rp-t">'+t('report_txt')+'</label><textarea id="rp-t" name="text" maxlength="500"></textarea></div>'+
    '<div><button class="btn primary" type="submit">'+t('report_send')+'</button></div></form></details>';
}

/* ---------- Views: events ---------- */
function filteredEvents(){
  var q=S.q.trim().toLowerCase();
  return sortedEvents().filter(function(e){
    var v=venue(e.v);
    if(!inWindow(e)) return false;
    if(S.city&&v.city!==S.city) return false;
    if(S.genre&&e.genres.indexOf(S.genre)<0) return false;
    if(S.type==='festival'&&e.type!=='festival') return false;
    if(S.type==='club'&&e.type==='festival') return false;
    if(q&&(e.title+' '+v.name+' '+v.city+' '+(e.lineup||[]).join(' ')+' '+orgsOf(e.id).map(function(o){ return o.name; }).join(' ')).toLowerCase().indexOf(q)<0) return false;
    return true;
  });
}
function eventsListHTML(){
  var list=filteredEvents();
  if(!list.length) return '<div class="chips" style="margin:6px 0 10px"><a class="chip" href="#orgs">'+t('orgs_t')+'</a></div><div class="empty">'+t('none_found')+'</div>';
  var q=S.q.trim().toLowerCase(), om=q.length>=2?ORGS.filter(function(o){ return o.name.toLowerCase().indexOf(q)>=0; }).slice(0,4):[];
  var orgRow='<div class="chips" style="margin:6px 0 10px">'+om.map(function(o){ return '<a class="chip" aria-pressed="true" href="#org-'+esc(o.slug)+'">'+esc(o.name)+' →</a>'; }).join('')+'<a class="chip" href="#orgs">'+t('orgs_t')+'</a></div>';
  return orgRow+'<p class="count">'+t('n_events',{n:list.length})+'</p><div class="list">'+list.map(eventCard).join('')+'</div>';
}
function viewEvents(){
  var cities={}; VENUES.forEach(function(v){ cities[v.city]=1; });
  var cityOpts='<option value="">'+t('all_cities')+'</option>'+Object.keys(cities).sort(function(a,b){ return a.localeCompare(b,'de'); }).map(function(c){ return '<option'+(S.city===c?' selected':'')+'>'+esc(c)+'</option>'; }).join('');
  return '<div class="row" style="justify-content:space-between;align-items:flex-end"><div><h1>'+t('events_title')+'</h1><p class="sub">'+t('events_sub')+'</p></div>'+
    '<div class="row"><a class="btn" href="#map">'+t('nav_map')+'</a><a class="btn primary" href="#new-event">+ '+t('add_event')+'</a></div></div>'+
    '<div class="filters"><div class="field f-q"><label for="f-q">'+t('search')+'</label><input id="f-q" type="text" value="'+esc(S.q)+'" placeholder="'+esc(t('search_ph'))+'" autocomplete="off"></div>'+
    '<div class="field"><label for="f-city">'+t('city')+'</label><select id="f-city" data-sel="city">'+cityOpts+'</select></div>'+
    '<div class="field"><label for="f-when">'+t('when')+'</label><select id="f-when" data-sel="when">'+whenOptions()+'</select></div></div>'+
    '<div class="chips" style="margin-top:12px">'+typeChips()+'</div><div class="chips" style="margin-top:8px">'+genreChips()+'</div>'+
    (S.type==='festival'?'<p class="sub">'+t('fest_note')+'</p>':'')+
    '<div id="evlist">'+eventsListHTML()+'</div>';
}
function viewEvent(id){
  var e=evt(id);
  if(!e) return '<a class="back" href="#events">← '+t('back')+'</a><div class="empty">'+t('no_event')+'</div>';
  var d=dayOf(e.off), v=venue(e.v), go=has(S.going,e.id), sv=has(S.saved,e.id), n=S.counts[e.id]||0;
  var lineup=e.lineup?e.lineup.map(function(x){ return '<a class="person plink" href="'+esc(artHref(x))+'">'+av(x)+'<div class="grow"><strong>'+esc(x)+'</strong></div><span class="chev" aria-hidden="true">›</span></a>'; }).join('')+(e.more?'<p class="sub" style="margin:4px 0 0">'+t('and_more',{n:e.more})+'</p>':''):emptyBox(t('lineup_tba'));
  var who;
  if(!S.user) who=emptyBox('<a class="link" href="#login" data-act="loginhere">'+t('login_to_see')+'</a>');
  else if(cache.att[e.id]===undefined){ who=loadingBox(); loadAttendees(e.id); }
  else who=cache.att[e.id].length?cache.att[e.id].map(function(p){ return personRow(p,'@'+esc(p.handle)+(p.city?' · '+esc(p.city):'')+(p.id!==S.user.id?' · '+t('conn_say'):''),true); }).join(''):emptyBox(t('nobody'));
  var fr=friendsAt(e.id), cdx=cdHTML(e);
  var hero=e.img?'<figure class="evbanner"><img src="'+esc(e.img)+'" alt="" loading="lazy" referrerpolicy="no-referrer"><figcaption>'+t('banner_by')+': '+esc(e.imgCredit||host(e.src||e.img))+'</figcaption></figure>':'';
  return '<a class="back" href="#events">← '+t('back')+'</a>'+hero+(cdx?'<p class="kicker">'+cdx+'</p>':'')+'<h1>'+esc(e.title)+'</h1>'+
    '<div class="chips" style="margin-top:12px">'+genreTags(e.genres)+(e.type==='festival'?' <span class="tag hot">'+t('fest_tag')+'</span>':'')+'</div>'+orgChips(e)+
    '<dl class="facts"><div><dt>'+t('date')+'</dt><dd>'+esc(fmtLong(d))+(e.endDate&&e.endDate!==e.date?' – '+esc(fmtLong(dayOf(e.endOff))):'')+'</dd></div><div><dt>'+t('time')+'</dt><dd>'+(e.time?esc(e.time):t('tba'))+'</dd></div>'+
    '<div><dt>'+t('venue')+'</dt><dd><a href="#club-'+v.id+'">'+esc(v.name)+'</a>, '+esc(v.city)+'</dd></div></dl>'+
    (e.nophone?'<div class="nophone"><div><b>'+t('nophone_t')+'</b><br>'+t('nophone_d')+'</div></div>':'')+
    '<div class="row" style="margin-top:20px">'+(evPhase(e)==='past'?'':tixCta(e))+orgIgBtn(e)+'<button type="button" class="btn '+(go?'on':'')+'" data-act="go" data-id="'+e.id+'" aria-pressed="'+go+'">'+(evPhase(e)==='past'?(go?'✓ '+t('was_there_on'):t('was_there')):(go?'✓ '+t('going'):t('go')))+'</button>'+
    '<button type="button" class="btn'+(sv?' on':'')+'" data-act="save" data-id="'+e.id+'" aria-pressed="'+sv+'">'+(sv?'★ '+t('saved_ev'):'☆ '+t('save_ev'))+'</button></div>'+
    checkinHTML(e)+evReviewsHTML(e)+
    '<div class="crewshare"><h2>'+t('crew_t')+'</h2><p class="sub">'+t('crew_sub')+'</p><div class="row">'+
      '<a class="btn primary" href="'+esc(waUrl(e))+'" target="_blank" rel="noopener" data-act="crewwa" data-id="'+e.id+'">'+t('crew_wa')+' ↗</a>'+
      (navigator.share?'<button type="button" class="btn" data-act="share" data-id="'+e.id+'">'+t('crew_more')+'</button>':'')+
      '<button type="button" class="btn" data-act="copylink" data-id="'+e.id+'">'+t('crew_copy')+'</button></div></div>'+
    crewHTML(e)+ridesHTML(e)+
    '<div class="row" style="margin-top:10px"><a class="btn" href="'+esc(gcalUrl(e))+'" target="_blank" rel="noopener">'+t('gcal')+' ↗</a>'+
    '<a class="btn" href="#map-'+v.id+'">'+t('show_map')+'</a></div>'+
    (n?'<p class="sub">'+t('going_n',{n:n})+'</p>':'')+
    (fr.length?'<div class="frline"><span class="fr">'+t('fr_going')+'</span>'+fr.slice(0,6).map(function(p){ return '<a href="#u-'+esc(p.handle)+'" title="'+esc(p.display_name)+'">'+av(p,30)+'</a>'; }).join('')+'<span class="sub" style="margin:0">'+esc(fr.slice(0,3).map(function(p){ return p.display_name; }).join(', '))+(fr.length>3?' +'+(fr.length-3):'')+'</span></div>':'')+
    '<div class="sec"><h2>'+t('tix_t')+'</h2>'+ticketsHTML(e)+'</div>'+
    '<div class="sec"><h2>'+t('lineup')+'</h2><div class="people">'+lineup+'</div></div>'+
    '<div class="sec"><h2>'+t('who_goes')+'</h2><div class="people">'+who+'</div></div>'+
    '<div class="sec"><h2>'+t('aware_t')+'</h2>'+awareHTML(v)+'</div>'+
    '<p class="srcbox">'+(e.src?t('source_t')+': <a class="link" href="'+esc(e.src)+'" target="_blank" rel="noopener">'+esc(host(e.src))+'</a>. '+t('source_note'):'')+'</p>'+
    (S.user?reportForm('event',e.id):'');
}
function loadAttendees(id){
  data(sb.from('attendance').select('profile_id,profiles(id,handle,display_name,avatar_url,city,verified)').eq('event_id',id)).then(function(rows){
    cache.att[id]=rows.filter(function(r){ return r.profiles; }).map(function(r){ return r.profiles; });
    if(location.hash==='#event-'+id) render(false);
  }).catch(function(err){ cache.att[id]=[]; fail(err); });
}

/* ---------- Views: home ---------- */
function relTime(iso){
  var m=Math.max(0,Math.round((Date.now()-new Date(iso).getTime())/60000));
  if(m<2) return t('ago_now'); if(m<60) return t('ago_min',{n:m});
  var h=Math.round(m/60); if(h<24) return t('ago_h',{n:h});
  var d=Math.round(h/24); return d===1?t('ago_1d'):t('ago_d',{n:d});
}
function weekendRange(){ var wd=dayOf(0).getDay(); var start=(wd===5||wd===6||wd===0)?0:5-wd; var end=(7-wd)%7; if(end<start) end=start+2; return [start,end]; }
function loadHome(){
  cache.home='loading';
  Promise.all([
    data(sb.from('posts').select('id,kind,title,body,link,created_at,author,profiles!posts_author_fkey(handle,display_name,avatar_url,verified)').eq('published',true).order('created_at',{ascending:false}).limit(10)),
    data(sb.from('headlines').select('url,source,title,published_at,lang').order('published_at',{ascending:false}).limit(40))
  ]).then(function(r){ cache.home={posts:r[0],headlines:r[1]}; if(location.hash===''||location.hash==='#home') render(false); })
    .catch(function(err){ cache.home={posts:[],headlines:[]}; fail(err); });
}
function postHTML(p){
  var a=p.profiles||{};
  return '<article class="card" style="margin-bottom:10px"><p class="sub" style="margin:0 0 6px;font-size:0.8125rem"><span class="tag'+(p.kind==='news'?' hot':'')+'">'+t('kind_'+p.kind)+'</span> '+
    (a.handle?'<a class="link" href="#u-'+esc(a.handle)+'">'+esc(a.display_name)+'</a>'+(a.verified?VB:''):'')+' · '+esc(relTime(p.created_at))+'</p>'+
    '<h3 style="margin:0 0 6px">'+esc(p.title)+'</h3>'+(p.body?'<p style="color:var(--text);white-space:pre-line;margin:0">'+esc(p.body)+'</p>':'')+
    (safeUrl(p.link)?'<p style="margin:8px 0 0"><a class="link" href="'+esc(p.link)+'" target="_blank" rel="noopener nofollow">'+esc(host(p.link))+' ↗</a></p>':'')+'</article>';
}
function headlinesFor(h){
  var all=(h&&h!=='loading')?h.headlines:[], mine=all.filter(function(x){ return x.lang===S.lang; }).slice(0,8);
  if(mine.length<5) mine=mine.concat(all.filter(function(x){ return x.lang!==S.lang; }).slice(0,5-mine.length));
  return mine;
}

/* ---------- Views: club ---------- */
function revStars(name,val,label,req){
  var h='<div class="field"><label>'+label+'</label><div class="starpick" role="radiogroup" aria-label="'+esc(label)+'">';
  for(var i=5;i>=1;i--) h+='<input type="radio" id="'+name+i+'" name="'+name+'" value="'+i+'"'+(val===i?' checked':'')+'><label for="'+name+i+'" title="'+i+'">★</label>';
  return h+'</div></div>';
}
function loadReviews(id){
  cache.reviews[id]='loading';
  /* DB 032: without login reviews come without author */
  data(sb.from('reviews').select('id,stars,sound,crowd,door,safety,body,created_at'+(S.user?',author,profiles(handle,display_name,avatar_url,verified)':'')).eq('venue_id',id).is('event_id',null).order('created_at',{ascending:false}).limit(30))
    .then(function(r){ cache.reviews[id]=r; if(location.hash==='#club-'+id) render(false); }).catch(function(err){ cache.reviews[id]=[]; fail(err); });
}
function bar(label,x){ return x?'<div class="rbar"><span>'+label+'</span><i><b style="width:'+(x/5*100)+'%"></b></i><em>'+String(x).replace('.',S.lang==='de'?',':'.')+'</em></div>':''; }
/* ---------- Event-Bewertungen + Check-in (DB 027) ---------- */
S.checkins=[]; S.myEvRev=[]; var EVR={}, ORGR={};
function evPhase(e){ var now=Date.now(), s=new Date(e.startsAt).getTime(), end=e.endsAt?new Date(e.endsAt).getTime():s+14*3600e3;
  return now<s-3600e3?'future':(now<=end+2*3600e3?'live':'past'); }
function canRate(e){ return !!S.user&&has(S.going,e.id)&&evPhase(e)!=='future'&&Date.now()-new Date(e.startsAt).getTime()<21*864e5; }
function loadEvReviews(id){ EVR[id]='loading';
  Promise.all([data(sb.from('event_ratings').select('*').eq('event_id',id)),
    data(sb.from('reviews').select('id,stars,sound,crowd,door,safety,lineup,awareness,body,verified,created_at'+(S.user?',author,profiles(handle,display_name,avatar_url,verified)':'')).eq('event_id',id).order('created_at',{ascending:false}).limit(50))])
  .then(function(r){ EVR[id]={sum:r[0][0]||null,list:r[1]}; if(location.hash.indexOf('#event-'+id)===0){ render(false); jumpRate(); } })
  .catch(function(err){ EVR[id]={sum:null,list:[]}; fail(err); }); }
function checkinHTML(e){
  if(!S.user||evPhase(e)!=='live') return '';
  var on=has(S.checkins,e.id);
  return '<div class="checkin'+(on?' on':'')+'"><div class="grow"><b>'+(on?'✓ ':'')+t(on?'ci_done':'ci_t')+'</b><p class="sub" style="margin:4px 0 0">'+t(on?'ci_done_sub':'ci_sub')+'</p></div>'+
    (on?'':'<button type="button" class="btn primary" data-act="checkin" data-id="'+e.id+'">'+t('ci_btn')+'</button>')+'</div>'; }
function rateBars(r){ return bar(t('er_lineup'),r.lineup)+bar(t('rev_sound'),r.sound)+bar(t('rev_crowd'),r.crowd)+bar(t('rev_door'),r.door)+bar(t('er_safety'),r.safety)+bar(t('er_aware'),r.awareness); }
function evReviewsHTML(e){
  if(evPhase(e)==='future') return '';
  var c=EVR[e.id]; if(c===undefined){ loadEvReviews(e.id); c='loading'; }
  if(c==='loading') return '<div class="sec" id="rate"><h2>'+t('er_t')+'</h2>'+loadingBox()+'</div>';
  var r=c.sum, mine=S.user?c.list.filter(function(x){ return x.author===S.user.id; })[0]:null, sc=r?(r.score||r.avg):0;
  var sum=r&&r.n?'<div class="rsum"><div class="rbig"><b>'+String(sc).replace('.',S.lang==='de'?',':'.')+'</b>'+starsHTML(sc)+'<em>'+(r.n===1?t('rev_one'):t('rev_n',{n:r.n}))+(r.n_verified?'<br>'+t('er_verified_n',{n:r.n_verified}):'')+'</em></div><div class="rbars">'+rateBars(r)+'</div></div>':emptyBox(t('er_none'));
  var form;
  if(!S.user) form='<p class="sub"><a class="link" href="#login" data-act="loginhere">'+t('er_login')+'</a></p>';
  else if(mine||canRate(e)) form='<details class="more"'+(mine?'':' open')+'><summary>'+(mine?'✎ '+t('rev_edit'):'★ '+t('er_write'))+'</summary>'+
    '<form class="form" data-form="review" data-v="'+e.v+'" data-ev="'+e.id+'" data-rid="'+(mine?mine.id:'')+'" style="margin-top:8px" novalidate>'+
    '<p class="sub" style="margin:0;font-size:0.8125rem">'+t('er_rules')+'</p>'+revStars('r-stars',mine&&mine.stars,t('rev_overall'))+
    '<div class="form2">'+revStars('r-lineup',mine&&mine.lineup,t('er_lineup'))+revStars('r-sound',mine&&mine.sound,t('rev_sound'))+'</div>'+
    '<div class="form2">'+revStars('r-crowd',mine&&mine.crowd,t('rev_crowd'))+revStars('r-door',mine&&mine.door,t('rev_door'))+'</div>'+
    '<div class="form2">'+revStars('r-safety',mine&&mine.safety,t('er_safety'))+revStars('r-aware',mine&&mine.awareness,t('er_aware'))+'</div>'+
    '<div class="field"><label for="r-body">'+t('rev_body')+'</label><textarea id="r-body" name="body" maxlength="2000">'+esc(mine&&mine.body||'')+'</textarea></div>'+
    '<div id="rev-err" class="sub" style="color:var(--accent);margin:0" role="alert"></div><div><button class="btn primary" type="submit">'+t('rev_send')+'</button></div></form></details>';
  else form='<p class="sub">'+t(has(S.going,e.id)?'er_closed':'er_only_go')+'</p>';
  var items=c.list.filter(function(x){ return x.body; }).slice(0,20).map(function(x){ var p=x.profiles||{};
    return '<div class="review">'+starsHTML(x.stars)+(x.verified?'<span class="vtick">✓ '+t('er_was_there')+'</span>':'')+'<p>'+esc(x.body)+'</p><p class="addr">'+(p.handle?'<a class="link" href="#u-'+esc(p.handle)+'">'+esc(p.display_name)+'</a>'+(p.verified?VB:''):'')+' · '+esc(relTime(x.created_at))+'</p></div>'; }).join('');
  return '<div class="sec" id="rate"><h2>'+t('er_t')+'</h2>'+sum+form+(items?'<div class="reviews">'+items+'</div>':'')+'<p class="sub" style="font-size:0.8125rem"><a class="link" href="legal/nutzungsbedingungen.html#bewertungen" target="_blank" rel="noopener">'+t('er_how')+'</a></p></div>';
}
function distM(a,b,c,d){ var R=6371000,r=Math.PI/180,x=Math.sin((c-a)*r/2),y=Math.sin((d-b)*r/2); return 2*R*Math.asin(Math.sqrt(x*x+Math.cos(a*r)*Math.cos(c*r)*y*y)); }
function jumpRate(){ if(!/^#event-\d+-rate$/.test(location.hash)) return; var el=document.getElementById('rate'); if(el&&el.scrollIntoView) setTimeout(function(){ el.scrollIntoView({block:'start'}); },50); }
function toRateHTML(){
  var list=EVENTS.concat(PAST).filter(function(e){ return has(S.going,e.id)&&!has(S.myEvRev,e.id)&&evPhase(e)==='past'&&canRate(e); }).sort(function(a,b){ return b.startsAt<a.startsAt?-1:1; }).slice(0,5);
  if(!list.length) return '';
  return '<div class="sec torate"><h2>'+t('er_torate')+'</h2><p class="sub">'+t('er_torate_sub')+'</p><div class="list" style="margin-top:0">'+list.map(function(e){
    var v=venue(e.v)||{}; return '<a class="ev" href="#event-'+e.id+'"><div class="grow"><strong>'+esc(e.title)+'</strong><p>'+esc(fmtLong(dayOf(e.off)))+' · '+esc(v.name||'')+'</p></div><span class="btn small primary">★ '+t('er_write')+'</span></a>'; }).join('')+'</div></div>'; }
function orgRatingHTML(o){
  var r=ORGR[o.id];
  if(r===undefined){ ORGR[o.id]=null; data(sb.from('organizer_ratings').select('*').eq('organizer_id',o.id)).then(function(x){ ORGR[o.id]=x[0]||false; if(location.hash==='#org-'+o.slug) render(false); }).catch(function(){ ORGR[o.id]=false; }); return ''; }
  if(!r||!r.n) return '';
  return '<div class="sec"><h2>'+t('rev_t')+'</h2><div class="rsum"><div class="rbig"><b>'+String(r.avg).replace('.',S.lang==='de'?',':'.')+'</b>'+starsHTML(r.avg)+'<em>'+t('org_rating',{n:r.n})+'</em></div><div class="rbars">'+rateBars(r)+'</div></div></div>'; }
function reviewsHTML(v){
  var r=RATINGS[v.id], list=cache.reviews[v.id];
  if(list===undefined){ loadReviews(v.id); list='loading'; }
  var sum=r&&r.n?'<div class="rsum"><div class="rbig"><b>'+String(r.avg).replace('.',S.lang==='de'?',':'.')+'</b>'+starsHTML(r.avg)+'<em>'+(r.n===1?t('rev_one'):t('rev_n',{n:r.n}))+'</em></div><div class="rbars">'+
    bar(t('rev_sound'),r.sound)+bar(t('rev_crowd'),r.crowd)+bar(t('rev_door'),r.door)+bar(t('rev_safety'),r.safety)+'</div></div>':emptyBox(t('rev_none'));
  var mine=S.user&&list!=='loading'?list.filter(function(x){ return x.author===S.user.id; })[0]:null;
  var items=list==='loading'?loadingBox():list.filter(function(x){ return x.body; }).slice(0,10).map(function(x){ var p=x.profiles||{};
    return '<div class="review">'+starsHTML(x.stars)+'<p>'+esc(x.body)+'</p><p class="addr">'+(p.handle?'<a class="link" href="#u-'+esc(p.handle)+'">'+esc(p.display_name)+'</a>'+(p.verified?VB:''):'')+' · '+esc(relTime(x.created_at))+'</p></div>'; }).join('');
  var form=!S.user?'<p class="sub"><a class="link" href="#login" data-act="loginhere">'+t('rev_login')+'</a></p>':
    '<details class="more"'+(mine?'':'')+'><summary>'+(mine?'✎ '+t('rev_edit'):'★ '+t('rev_write'))+'</summary><form class="form" data-form="review" data-v="'+v.id+'" data-rid="'+(mine?mine.id:'')+'" style="margin-top:8px" novalidate>'+
    '<p class="sub" style="margin:0;font-size:0.8125rem">'+t('rev_rules')+'</p>'+
    revStars('r-stars',mine&&mine.stars,t('rev_overall'))+
    '<div class="form2">'+revStars('r-sound',mine&&mine.sound,t('rev_sound'))+revStars('r-crowd',mine&&mine.crowd,t('rev_crowd'))+'</div>'+
    '<div class="form2">'+revStars('r-door',mine&&mine.door,t('rev_door'))+revStars('r-safety',mine&&mine.safety,t('rev_safety'))+'</div>'+
    '<div class="field"><label for="r-body">'+t('rev_body')+'</label><textarea id="r-body" name="body" maxlength="2000">'+esc(mine&&mine.body||'')+'</textarea></div>'+
    '<div id="rev-err" class="sub" style="color:var(--accent);margin:0" role="alert"></div><div><button class="btn primary" type="submit">'+t('rev_send')+'</button></div></form></details>';
  return sum+form+(items?'<div class="reviews">'+items+'</div>':'');
}
function viewClub(id){
  var v=venue(id);
  if(!v) return '<a class="back" href="#map">← '+t('back')+'</a><div class="empty">'+t('no_club')+'</div>';
  var evs=sortedEvents().filter(function(e){ return e.v===id&&upcoming(e); });
  var facts=RULE_KEYS.map(function(k){ var x=v.rules[k]; return '<div><dt>'+t(RULE_LABEL[k])+'</dt><dd'+(x?'':' style="color:var(--muted);font-weight:400"')+'>'+(x?esc(ruleVal(x)):t('not_set'))+'</dd></div>'; }).join('');
  var vf=has(S.vfollow,v.id);
  return '<a class="back" href="#map-'+v.id+'">← '+t('back')+'</a><h1>'+esc(v.name)+'</h1><p style="margin:10px 0 0">'+ratingLine(v.id)+'</p><p class="sub">'+esc(v.addr||v.city)+(v.approx?' · '+t('approx'):'')+'</p>'+(v.kind!=='club'?'<p class="sub"><span class="tag">'+t('kind_'+v.kind)+'</span> '+t('kind_note')+'</p>':'')+
    '<div class="row" style="margin-top:16px"><button type="button" class="btn '+(vf?'on':'primary')+'" data-act="vfollow" data-id="'+v.id+'" aria-pressed="'+vf+'">'+(vf?'✓ '+t('followed_club'):'+ '+t('follow_club'))+'</button><a class="btn" href="#map-'+v.id+'">'+t('show_map')+'</a></div>'+(vf?'<p class="sub" style="font-size:0.8125rem">'+t('push_note')+'</p>':'')+
    '<div class="sec"><h2>'+t('rev_t')+'</h2>'+reviewsHTML(v)+'</div>'+
    '<div class="sec"><h2>'+t('rules_t')+'</h2><dl class="facts" style="margin-top:0">'+facts+'</dl></div>'+
    '<div class="sec"><h2>'+t('aware_t')+'</h2>'+awareHTML(v)+'</div>'+
    '<div class="sec"><h2>'+t('upcoming')+'</h2>'+(evs.length?'<div class="list" style="margin-top:0">'+evs.map(eventCard).join('')+'</div>':emptyBox(t('no_ev_here')))+'</div>'+
    '<div class="sec"><h2>'+t('past_t')+'</h2>'+pastHTML('club'+v.id,function(){ return data(sb.from('events').select('id,title,starts_at,venue_id,status').eq('venue_id',v.id).eq('status','published').lt('starts_at',new Date().toISOString()).order('starts_at',{ascending:false}).limit(30)).then(pastEvRows); })+'</div>';
}

/* ---------- Views: artists, profiles ---------- */
/* Artist-Verzeichnis: aus den Line-ups unserer Events (event_lineup) + verifizierte Artist-Profile.
   Herkunftsland kennen wir nicht. Gefiltert wird ehrlich nach „Spielt in“ (Land der Auftritte). */
var ART=null, ARTP={};   /* ART: Liste oder 'loading'/'error'; ARTP: verifizierte Profile je Name/ID */
function artKey(n){ return String(n||'').trim().toLowerCase(); }
function artHref(n){ return '#artist-'+encodeURIComponent(String(n).trim()); }
function artSaved(){ try{ return JSON.parse(lsGet('rs-artsave')||'[]'); }catch(e){ return []; } }
function loadArtists(){
  ART='loading';
  function page(from,acc){ /* PostgREST liefert höchstens 1000 Zeilen pro Abruf */
    return data(sb.from('event_lineup').select('name,artist_id,events(id,starts_at,venue_id,genres,status)').range(from,from+999)).then(function(r){ acc=acc.concat(r); return r.length===1000&&from<9000?page(from+1000,acc):acc; }); }
  Promise.all([page(0,[]), data(sb.from('profiles').select('id,handle,display_name,avatar_url,city,verified,socials').eq('role','artist').eq('verified',true))]).then(function(res){
    ARTP={}; res[1].forEach(function(p){ ARTP['id:'+p.id]=p; ARTP[artKey(p.display_name)]=p; });
    var m={}, now=Date.now();
    res[0].forEach(function(r){ var ev=r.events; if(!ev||ev.status!=='published'||!r.name) return; var k=artKey(r.name);
      var a=m[k]=m[k]||{key:k,names:{},genres:{},ccs:{},next:null,n:0,past:0,pid:null};
      a.names[r.name]=(a.names[r.name]||0)+1; if(r.artist_id) a.pid=r.artist_id;
      (ev.genres||[]).forEach(function(g){ a.genres[g]=(a.genres[g]||0)+1; });
      var v=venue(ev.venue_id); if(v) a.ccs[cityCC(v.city).cc]=1;
      if(new Date(ev.starts_at).getTime()>now-12*3600000){ a.n++; var e=evt(ev.id); if(e&&upcoming(e)&&(!a.next||e.off<a.next.off)) a.next=e; } else a.past++; });
    res[1].forEach(function(p){ var k=artKey(p.display_name); if(!m[k]) m[k]={key:k,names:{},genres:{},ccs:{},next:null,n:0,past:0,pid:p.id}; m[k].names[p.display_name]=99; });
    ART=Object.keys(m).map(function(k){ var a=m[k];
      a.name=Object.keys(a.names).sort(function(x,y){ return a.names[y]-a.names[x]; })[0];
      a.prof=(a.pid&&ARTP['id:'+a.pid])||ARTP[k]||null;
      a.glist=Object.keys(a.genres).sort(function(x,y){ return a.genres[y]-a.genres[x]; });
      return a; });
    if(/^#artist/.test(location.hash)) render(false);
  }).catch(function(err){ ART='error'; if(/^#artist/.test(location.hash)) render(false); fail(err); });
}
function artByKey(k){ if(!ART||typeof ART==='string') return null; for(var i=0;i<ART.length;i++) if(ART[i].key===k) return ART[i]; return null; }
function viewArtists(){
  if(ART===null) loadArtists();
  var head='<h1>'+t('artists_title')+'</h1><p class="sub">'+t('artists_sub')+'</p>';
  if(ART==='loading') return head+loadingBox();
  if(ART==='error') return head+errBox();
  var A=S.art=S.art||{q:'',g:'',cc:'',saved:false}, q=A.q.trim().toLowerCase(), sv=artSaved();
  var gs={}, ccs={}; ART.forEach(function(a){ a.glist.forEach(function(g){ gs[g]=1; }); Object.keys(a.ccs).forEach(function(c){ ccs[c]=1; }); });
  var list=ART.filter(function(a){ return (!q||a.key.indexOf(q)>=0)&&(!A.g||a.genres[A.g])&&(!A.cc||a.ccs[A.cc])&&(!A.saved||has(sv,a.key)); })
    .sort(function(x,y){ return x.name.localeCompare(y.name,'de',{sensitivity:'base'}); });
  var opt=function(val,label,cur){ return '<option value="'+esc(val)+'"'+(val===cur?' selected':'')+'>'+esc(label)+'</option>'; };
  var filters='<div class="filters dirf">'+
    '<div class="field"><label for="art-q">'+t('dir_search')+'</label><input id="art-q" type="search" autocomplete="off" value="'+esc(A.q)+'" placeholder="'+esc(t('art_search_ph'))+'"></div>'+
    '<div class="field"><label for="art-g">'+t('art_genre')+'</label><select id="art-g">'+opt('',t('dir_all'),A.g)+Object.keys(gs).sort().map(function(g){ return opt(g,g,A.g); }).join('')+'</select></div>'+
    '<div class="field"><label for="art-cc">'+t('art_plays_in')+'</label><select id="art-cc">'+opt('',t('dir_all'),A.cc)+Object.keys(ccs).sort().map(function(c){ return opt(c,ccName(c),A.cc); }).join('')+'</select></div>'+
    '</div><div class="chips" style="margin:0 0 6px"><button type="button" class="chip" data-act="artsavedf" aria-pressed="'+A.saved+'">★ '+t('art_saved_f',{n:sv.length})+'</button></div>';
  var body='', cur='';
  list.slice(0,600).forEach(function(a){ var L=dirLetter(a.name); if(L!==cur){ if(cur) body+='</div>'; cur=L; body+='<h3 class="dletter" id="dl-'+L+'">'+L+'</h3><div class="dgrid">'; }
    body+='<a class="dcard" href="'+esc(artHref(a.name))+'">'+(a.prof?av(a.prof,40):av(a.name,40))+'<div class="grow"><strong>'+esc(a.name)+(a.prof?VB:'')+'</strong><p>'+esc(a.glist.slice(0,2).join(', ')||'–')+'</p><p class="dnext">'+esc(nextTxt(a.next))+'</p></div>'+(a.n?'<span class="tag hot">'+t('org_next_n',{n:a.n})+'</span>':'')+'</a>'; });
  if(cur) body+='</div>';
  var letters=list.length>12?'<nav class="azbar" aria-label="A–Z">'+list.map(function(a){ return dirLetter(a.name); }).filter(function(l,i,arr){ return arr.indexOf(l)===i; }).map(function(l){ return '<a href="#artists" data-act="dirjump" data-id="'+l+'">'+l+'</a>'; }).join('')+'</nav>':'';
  return head+filters+'<p class="count">'+t('art_count',{n:list.length})+(list.length>600?' · '+t('art_more'):'')+'</p>'+letters+'<div class="dirlist">'+(list.length?body:emptyBox(t('none_found')))+'</div>';
}
function viewArtist(name){
  var k=artKey(name), back='<a class="back" href="#artists">← '+t('artists_title')+'</a>';
  if(ART===null) loadArtists();
  if(ART==='loading') return back+loadingBox();
  if(ART==='error') return back+errBox();
  var a=artByKey(k)||{key:k,name:String(name).trim(),glist:[],ccs:{},prof:ARTP[k]||null};
  var up=sortedEvents().filter(function(e){ return upcoming(e)&&has(e.lineupLc,k); });
  var p=a.prof, sv=has(artSaved(),k), fo=p&&followsP(p.id);
  var past=pastHTML('art:'+k,function(){ return data(sb.from('event_lineup').select('events(id,title,starts_at,venue_id,status)').ilike('name',a.name.replace(/[\\%_]/g,'\\$&'))).then(function(r){ return pastEvRows(r.map(function(x){ return x.events; })); }); });
  var cc=Object.keys(a.ccs).map(ccName);
  var btn=p&&(!S.user||S.user.id!==p.id)?'<button type="button" class="btn '+(fo?'on':'primary')+'" data-act="follow" data-id="'+esc(p.id)+'" data-h="'+esc(p.handle)+'" aria-pressed="'+!!fo+'">'+(fo?'✓ '+t('following'):'+ '+t('follow'))+'</button><a class="btn" href="#u-'+esc(p.handle)+'">'+t('art_profile')+'</a>'
    :'<button type="button" class="btn '+(sv?'on':'primary')+'" data-act="artsave" data-id="'+esc(k)+'" aria-pressed="'+sv+'">'+(sv?'★ '+t('art_saved'):'☆ '+t('art_save'))+'</button>';
  return back+'<div class="hero">'+(p?av(p,84):av(a.name,84))+'<div><p class="kicker" style="margin:0">'+t('art_kicker')+'</p><h1>'+esc(p?p.display_name:a.name)+(p&&p.verified?VB:'')+'</h1>'+
    '<p class="sub" style="margin-top:6px">'+(p&&p.city?esc(p.city)+' · ':'')+(a.glist.length?esc(a.glist.slice(0,3).join(', ')):t('art_no_genre'))+'</p></div></div>'+
    (cc.length?'<p class="sub">'+t('art_plays_in')+': '+esc(cc.join(', '))+'</p>':'')+
    (p?socialsHTML(p.socials):'<p class="sub" style="font-size:0.8125rem">'+t('art_unclaimed')+'</p>')+
    '<div class="row" style="margin-top:14px">'+btn+'</div>'+
    '<div class="sec"><h2>'+t('art_next')+'</h2>'+(up.length?'<div class="list" style="margin-top:0">'+up.map(eventCard).join('')+'</div>':emptyBox(t('art_none')))+'</div>'+
    '<div class="sec"><h2>'+t('past_t')+'</h2>'+past+'</div>';
}
function viewProfile(handle){
  var key=handle.toLowerCase();
  if(cache.profile[key]===undefined){
    cache.profile[key]='loading';
    data(sb.from('profiles').select('id,handle,display_name,avatar_url,city,bio,socials,verified,role').eq('handle',key).maybeSingle()).then(function(p){
      if(!p){ cache.profile[key]=null; return; }
      if(!S.user){ p.goes=[]; return p; }
      return data(sb.from('attendance').select('event_id').eq('profile_id',p.id)).then(function(a){ p.goes=a.map(function(x){ return x.event_id; }); return p; });
    }).then(function(p){ if(p) cache.profile[key]=p; if(location.hash.toLowerCase()==='#u-'+key) render(false); })
      .catch(function(err){ cache.profile[key]='error'; if(location.hash.toLowerCase()==='#u-'+key) render(false); fail(err); });
  }
  var p=cache.profile[key];
  var back='<a class="back" href="#" data-act="c-back">← '+t('back')+'</a>';
  if(p==='loading') return back+loadingBox();
  if(p==='error') return back+errBox();
  if(!p) return back+'<div class="empty">'+t('profile_nf')+'</div>';
  var mine=S.user&&S.user.id===p.id, fo=!!followsP(p.id);
  var evs=(p.goes||[]).map(evt).filter(Boolean).sort(function(a,b){ return a.off-b.off; });
  return back+'<div class="hero">'+av(p,84)+'<div><h1>'+esc(p.display_name)+(p.verified?VB.replace('class="vb"','class="vb" style="width:26px;height:26px"'):'')+'</h1>'+
    '<p class="sub" style="margin-top:6px">@'+esc(p.handle)+(p.city?' · '+esc(p.city):'')+(p.verified?' · '+t('verified'):'')+'</p></div></div>'+
    fstatsHTML(p.id)+
    (mine?'':'<div class="row" style="margin-top:16px"><button type="button" class="btn" data-act="dm" data-id="'+esc(p.id)+'">'+t('write_dm')+'</button>'+'</div><div class="row" style="margin-top:8px"><button type="button" class="btn '+(fo?'on':'primary')+'" data-act="follow" data-id="'+esc(p.id)+'" data-h="'+esc(p.handle)+'" aria-pressed="'+fo+'">'+(fo?'✓ '+t('following'):'+ '+t('follow'))+'</button></div>')+
    (p.bio?'<p class="sub" style="margin-top:16px">'+esc(p.bio)+'</p>':'')+socialsHTML(p.socials)+
    (evs.length?'<div class="sec"><h2>'+t('upcoming_going')+'</h2><div class="list" style="margin-top:0">'+evs.map(eventCard).join('')+'</div></div>':'')+
    (S.user&&!mine?'<div class="sec"><div class="row"><button type="button" class="btn small" data-act="block" data-id="'+esc(p.id)+'">'+t('block')+'</button></div>'+reportForm('profile',p.id)+'<p class="sub">'+t('safety_note')+'</p></div>':'')+
    (mine?'<div class="row" style="margin-top:20px"><a class="btn" href="#me">'+t('me_title')+'</a></div>':'');
}

/* ---------- Followers / following ---------- */
var FSTATS={};
function fstatsHTML(id){
  if(!S.user) return ''; /* DB 032: follows only with login */
  var st=FSTATS[id];
  if(st===undefined){ FSTATS[id]=null;
    Promise.all([sb.from('follows').select('artist',{count:'exact',head:true}).eq('artist',id),sb.from('follows').select('follower',{count:'exact',head:true}).eq('follower',id)])
      .then(function(r){ FSTATS[id]={a:r[0].count||0,b:r[1].count||0}; render(false); }).catch(function(){}); }
  st=FSTATS[id]||{a:'–',b:'–'};
  return '<div class="fstats"><a href="#followers-'+esc(id)+'"><b>'+st.a+'</b><span>'+t('followers_l')+'</span></a><a href="#following-'+esc(id)+'"><b>'+st.b+'</b><span>'+t('following_l')+'</span></a></div>';
}
var FLIST={};
function viewFollowList(id,followers){
  if(!S.user){ setTimeout(function(){ needLogin(); },0); return loadingBox(); }
  var key=(followers?'a':'b')+id, rows=FLIST[key];
  if(rows===undefined){ FLIST[key]='loading';
    var q=followers?sb.from('follows').select('follower,profiles!follows_follower_fkey(id,handle,display_name,avatar_url,verified)').eq('artist',id):sb.from('follows').select('artist,profiles!follows_artist_fkey(id,handle,display_name,avatar_url,verified)').eq('follower',id);
    data(q.limit(500)).then(function(r){ FLIST[key]=r.map(function(x){ return x.profiles; }).filter(Boolean); render(false); }).catch(function(err){ FLIST[key]=[]; fail(err); }); rows='loading'; }
  var list=rows==='loading'?loadingBox():(rows.length?'<div class="people">'+rows.map(function(p){ return '<a class="person" href="#u-'+esc(p.handle)+'">'+av(p)+'<div class="grow"><strong>'+esc(p.display_name)+(p.verified?VB:'')+'</strong><p>@'+esc(p.handle)+'</p></div></a>'; }).join('')+'</div>':emptyBox(t('none_yet')));
  return '<a class="back" href="#" data-act="c-back">← '+t('back')+'</a><h1>'+(followers?t('followers_l'):t('following_l'))+'</h1><div class="sec">'+list+'</div>';
}

/* ---------- Views: Chats (Messenger wie die Instagram-DMs, DB 033 + 036) ----------
   #connect   Postfach: Suche, Crew-Reihe (deine Events + Leute, Online-Punkt), Filter, Anfragen, Chatliste
   #newmsg    Neue Nachricht: Raver suchen, Vorschläge, neue Gruppe
   #requests  Nachrichtenanfragen (Leute, denen du nicht folgst)   #archive  Archiv
   #chat-<id> Chat   #chatinfo-<id> Infos/Einstellungen   #fwd  Weiterleiten
   Ohne DB 036 läuft alles mit my_chats2 weiter, nur die neuen Funktionen bleiben ausgeblendet (V36=false). */
var CONNY=0, V36=null;
function backLink(){ var h=S.backH||'#connect'; return '<a class="back" href="'+esc(h)+'">← '+(h==='#connect'?t('chats'):t('back'))+'</a>'; }
var IC={
  pen:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/></svg>',
  bell:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/></svg>',
  info:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/></svg>',
  cam:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/></svg>',
  mic:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  more:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h.01M12 12h.01M20 12h.01" stroke-width="3.2"/></svg>',
  pin:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6l-1 6 4 4H6l4-4z"/><path d="M12 13v8"/></svg>',
  mute:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>',
  reply:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6l-6 6 6 6"/><path d="M4 12h10a6 6 0 0 1 6 6v1"/></svg>',
  play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>',
  pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h3v16H7zM14 4h3v16h-3z" fill="currentColor"/></svg>',
  img:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 2.5-2.5L20 19"/></svg>',
  stk:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12.5V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h5.5z"/><path d="M12.5 20c0-4.1 3.4-7.5 7.5-7.5"/><path d="M8.5 13.5c1.6 1.5 3.4 1.6 5 .4"/><path d="M9 9.5h.01M14 9.5h.01" stroke-width="2.4"/></svg>',
  trash:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13"/></svg>',
  up:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  back:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>'
};
function noop(){}
function firstName(p){ return String((p&&(p.display_name||('@'+p.handle)))||'?').trim().split(/\s+/)[0]; }
function hasDm(uid){ return Array.isArray(cache.chats)&&cache.chats.some(function(x){ return x.other_id===uid&&x.last_id!==null; }); }

/* Online/zuletzt aktiv (DB 036 activity_of, beide Seiten müssen den Schalter anhaben) */
var ACT={}, ACTIDS={}, ACTT=0;
function loadActivity(ids,force){
  if(V36!==true||!S.user) return;
  (ids||[]).forEach(function(id){ if(id&&id!==S.user.id) ACTIDS[id]=1; });
  var all=Object.keys(ACTIDS); if(!all.length) return;
  var now=Date.now(); if(!force&&now-ACTT<45000) return; ACTT=now;
  sb.rpc('activity_of',{p_ids:all.slice(0,60)}).then(function(r){ if(r.error) return; var ch=false, got={};
    (r.data||[]).forEach(function(a){ got[a.profile_id]=1; if(ACT[a.profile_id]!==a.last_active_at){ ACT[a.profile_id]=a.last_active_at; ch=true; } });
    all.forEach(function(id){ if(!got[id]&&ACT[id]){ delete ACT[id]; ch=true; } });
    if(ch) paintStatus(); },noop);
}
function isOnline(uid){ var a=ACT[uid]; return !!a&&Date.now()-new Date(a).getTime()<150000; }
function actText(uid){ var a=ACT[uid]; if(!a) return ''; var m=Math.round((Date.now()-new Date(a).getTime())/60000), de=S.lang==='de';
  if(m<3) return t('m_online'); if(m<60) return t('m_active',{t:m+(de?' Min.':' min')});
  var h=Math.round(m/60); if(h<24) return t('m_active',{t:h+(de?' Std.':' h')});
  var d=Math.round(h/24); return d<7?t('m_active',{t:d+(de?(d===1?' Tag':' Tagen'):(d===1?' day':' days'))}):''; }
function avDot(p,size,uid){ return '<span class="avw">'+av(p,size)+(uid&&isOnline(uid)?'<i class="odot"></i>':'')+'</span>'; }
function paintStatus(){ var cid=chatCid(); if(cid){ var st=document.getElementById('chstat'); if(st) st.textContent=chStatusText(cid); return; }
  if(isListHash()||location.hash==='#newmsg'||location.hash==='#crew') render(false); }
setInterval(function(){ if(S.user&&V36===true&&!document.hidden) sb.rpc('touch_active').then(noop,noop); },60000);
document.addEventListener('visibilitychange',function(){ if(!document.hidden&&S.user&&V36===true){ sb.rpc('touch_active').then(noop,noop); loadActivity([],true); var cid=chatCid(); if(cid) loadChat(cid,true).catch(noop); } });

/* Leute von deinen Events (für Crew-Reihe und Vorschläge) */
function ensureConnect(){
  if(cache.connect!==null) return;
  cache.connect='loading';
  var mine=S.going.slice();
  var p=mine.length?data(sb.from('attendance').select('event_id,profile_id,profiles(handle,display_name,avatar_url,city,verified)').in('event_id',mine)):Promise.resolve([]);
  p.then(function(rows){
    var by={};
    rows.forEach(function(r){ if(!r.profiles||r.profile_id===S.user.id) return; var k=r.profile_id; (by[k]=by[k]||{p:r.profiles,ev:[],id:k}).ev.push(r.event_id); });
    cache.connect=Object.keys(by).map(function(k){ return by[k]; }).sort(function(a,b){ return b.ev.length-a.ev.length; });
    if(location.hash==='#connect'||location.hash==='#newmsg'||location.hash==='#crew') render(false);
  }).catch(function(err){ cache.connect=[]; fail(err); });
}
function crewPeople(){
  var seen={}, out=[], c=Array.isArray(cache.connect)?cache.connect:[];
  c.forEach(function(x){ if(!seen[x.id]){ seen[x.id]=1; out.push({p:Object.assign({id:x.id},x.p),ev:x.ev}); } });
  (S.follow||[]).forEach(function(p){ if(p&&p.id&&p.handle&&!seen[p.id]){ seen[p.id]=1; out.push({p:p,ev:[]}); } });
  out.sort(function(a,b){ return ((isOnline(b.p.id)?1:0)-(isOnline(a.p.id)?1:0))||(b.ev.length-a.ev.length); });
  return out.slice(0,24);
}
/* Crew-Reihe oben wie die Notizen-Reihe bei Instagram: „Raver finden“, deine nächsten Event-Gruppen, dann Leute.
   Die Sprechblase über dem Bild zeigt echte Daten (gemeinsames Event bzw. Event-Gruppe), keine erfundenen Notizen. */
function crewRowIG(){
  var evs=S.going.map(evt).filter(function(e){ return e&&upcoming(e); }).sort(function(a,b){ return a.off-b.off; }).slice(0,4);
  var ppl=crewPeople(); loadActivity(ppl.map(function(x){ return x.p.id; }));
  var note=function(txt){ return txt?'<span class="cnote">'+esc(String(txt).slice(0,28))+'</span>':'<span class="cnote empty" aria-hidden="true"></span>'; };
  var items=['<a class="crew" href="#newmsg">'+note('')+'<span class="cplus" aria-hidden="true">+</span><span class="cn">'+t('m_find_short')+'</span></a>']
    .concat(evs.map(function(e){ var d=dayOf(e.off);
      return '<button type="button" class="crew" data-act="joingrp" data-id="'+e.id+'" aria-label="'+esc(t('conn_grp')+': '+e.title)+'">'+note(t('conn_grp'))+'<span class="evav ring" style="--s:64px"><b>'+d.getDate()+'</b><small>'+esc(fmtMonth(d))+'</small></span><span class="cn">'+esc(e.title)+'</span></button>'; }))
    .concat(ppl.map(function(x){ var p=x.p, ev=x.ev.map(evt).filter(Boolean)[0], on=isOnline(p.id);
      return '<button type="button" class="crew" data-act="dm" data-id="'+esc(p.id)+'"'+(ev&&!hasDm(p.id)?' data-t="'+esc(t('ice_ev',{e:ev.title}))+'"':'')+' aria-label="'+esc(t('msg_btn')+': '+(p.display_name||p.handle)+(on?' · '+t('m_online'):''))+'">'+note(ev?ev.title:'')+avDot(p,64,p.id)+'<span class="cn">'+esc(firstName(p))+'</span></button>'; }));
  var anyNote=evs.length||ppl.some(function(x){ return x.ev.map(evt).filter(Boolean).length; });
  return '<div class="crewrow ig'+(anyNote?'':' nonotes')+'" role="list" aria-label="'+esc(t('m_crew'))+'">'+items.map(function(h){ return '<div role="listitem">'+h+'</div>'; }).join('')+'</div>';
}
function crewRowHTML(){
  var evs=S.going.map(evt).filter(function(e){ return e&&upcoming(e); }).sort(function(a,b){ return a.off-b.off; }).slice(0,4);
  var ppl=crewPeople(); loadActivity(ppl.map(function(x){ return x.p.id; }));
  if(!evs.length&&!ppl.length) return '<div class="card nextev empty-cta"><p>'+t('conn_noev')+'</p><div class="row"><a class="btn primary" href="#events">'+t('conn_toev')+'</a></div></div>';
  var items=evs.map(function(e){ var d=dayOf(e.off);
    return '<button type="button" class="crew" data-act="joingrp" data-id="'+e.id+'" aria-label="'+esc(t('conn_grp')+': '+e.title)+'"><span class="evav" style="--s:58px"><b>'+d.getDate()+'</b><small>'+esc(fmtMonth(d))+'</small></span><span class="cn">'+esc(e.title)+'</span></button>'; })
    .concat(ppl.map(function(x){ var p=x.p, ev=x.ev.map(evt).filter(Boolean)[0], on=isOnline(p.id);
      return '<button type="button" class="crew" data-act="dm" data-id="'+esc(p.id)+'"'+(ev&&!hasDm(p.id)?' data-t="'+esc(t('ice_ev',{e:ev.title}))+'"':'')+' aria-label="'+esc(t('msg_btn')+': '+(p.display_name||p.handle)+(on?' · '+t('m_online'):''))+'">'+avDot(p,58,p.id)+'<span class="cn">'+esc(firstName(p))+'</span></button>'; }));
  return '<div class="crewrow" role="list" aria-label="'+esc(t('m_crew'))+'">'+items.map(function(h){ return '<div role="listitem">'+h+'</div>'; }).join('')+'</div>';
}
function notifAsk(){
  if(!('Notification' in window)||Notification.permission!=='default'||lsGet('rs-notif-ask')||!Array.isArray(cache.chats)||!cache.chats.length) return '';
  return '<div class="card nask"><div class="grow"><strong>'+t('m_notif_t')+'</strong><p class="sub" style="margin:2px 0 0">'+t('m_notif_sub')+'</p></div><div class="row"><button type="button" class="btn small primary" data-act="c-notif">'+t('m_notif_on')+'</button><button type="button" class="btn small" data-act="c-notifx">'+t('inst_x')+'</button></div></div>';
}
function chatsEmptyHTML(){
  var ppl=crewPeople().filter(function(x){ return x.ev.length; }).slice(0,5);
  loadActivity(ppl.map(function(x){ return x.p.id; }));
  var hasEv=S.going.some(function(id){ var e=evt(id); return e&&upcoming(e); });
  var out='<div class="mempty"><h2>'+t('m_empty_t')+'</h2><p>'+t('m_empty_p')+'</p><div class="row">'+
    '<a class="btn primary" href="#newmsg">'+t('m_find_ravers')+'</a>'+(hasEv?'':'<a class="btn" href="#events">'+t('conn_toev')+'</a>')+'</div></div>';
  if(ppl.length) out+='<div class="sec"><h2>'+t('m_sugg_ev')+'</h2><div class="chatl">'+ppl.map(function(x){
    var p=x.p, ev=x.ev.map(evt).filter(Boolean)[0];
    return '<div class="crow msr"><a class="cmain" href="#u-'+esc(p.handle||'')+'">'+avDot(p,48,p.id)+'<div class="grow"><strong>'+esc(p.display_name||('@'+p.handle))+'</strong>'+
      (ev?'<span class="cl">'+esc(t('m_goes_too',{e:ev.title}))+'</span>':'')+'</div></a>'+
      '<button type="button" class="btn small primary" data-act="dm" data-id="'+esc(p.id)+'"'+(ev&&!hasDm(p.id)?' data-t="'+esc(t('ice_ev',{e:ev.title}))+'"':'')+'>'+t('m_say_hi')+'</button></div>'; }).join('')+'</div></div>';
  return out;
}
function viewConnect(){
  if(!S.user) return '<h1>'+t('chats')+'</h1><p class="sub">'+t('connect_sub')+'</p><div class="empty">'+t('connect_login')+'<div class="row" style="justify-content:center;margin-top:12px"><a class="btn primary" href="#login" data-act="loginhere">'+t('to_login')+'</a></div></div>';
  ensureConnect();
  var c=cache.chats; if(c===null){ loadChats(); c='loading'; }
  var arr=Array.isArray(c)?c:[];
  var reqs=arr.filter(function(x){ return x.is_request&&x.last_id; }), arch=arr.filter(function(x){ return x.archived_at&&!x.is_request; });
  /* Wie bei Insta: oben Titel + ein klarer Knopf, darunter Suche, dann die Liste. Alles andere nur, wenn es etwas gibt. */
  var empty=c!=='loading'&&!arr.some(function(x){ return !x.archived_at&&!x.is_request; });
  var me=S.me||{};
  var head='<div class="mhead ig"><h1>'+(me.handle?'<span class="mh-handle">'+esc(me.handle)+'</span>':t('chats'))+'</h1>'+
    '<a class="ibtn mnew" href="#newmsg" aria-label="'+esc(t('m_new'))+'" title="'+esc(t('m_new'))+'">'+IC.pen+'</a></div>';
  var search='<div class="msearch" role="search"><label class="sr" for="cq">'+t('m_search_l')+'</label><input id="cq" type="search" autocomplete="off" enterkeyhint="search" placeholder="'+esc(t('m_search'))+'" value="'+esc(S.cq||'')+'"></div>';
  var wrap=function(h){ return '<div class="inbox ig">'+h+'</div>'; };
  if((S.cq||'').trim()) return wrap(head+search+'<div id="cq-res" aria-live="polite">'+searchResHTML()+'</div>')+rowMenuHTML();
  if(c==='loading') return wrap(head+search+loadingBox());
  var list=arr.filter(function(x){ return !x.archived_at&&!x.is_request; });
  var secHead='<div class="msec"><h2>'+t('m_msgs')+'</h2>'+(reqs.length?'<a class="mreq on" href="#requests">'+t('m_req_short')+' ('+reqs.length+')</a>':'<a class="mreq" href="#requests">'+t('m_req_short')+'</a>')+'</div>';
  var archLine=arch.length?'<a class="mline-link" href="#archive"><span>'+t('m_arch_n',{n:arch.length})+'</span><span aria-hidden="true">›</span></a>':'';
  if(!list.length) return wrap(head+search+crewRowIG()+secHead+chatsEmptyHTML()+archLine);
  var hint=V36&&!lsGet('rs-hint-chat')?'<p class="mhint">'+t('m_hint')+' <button type="button" class="linkbtn" data-act="c-hintx">'+t('m_hint_ok')+'</button></p>':'';
  return wrap(head+search+crewRowIG()+secHead+hint+'<div class="chatl">'+list.map(rowHTML).join('')+'</div>'+archLine)+rowMenuHTML();
}
/* Suche: Chats (Name), Leute (Raver-Suche) und Nachrichten (DB 036 search_messages) */
var MSQ={}, CQT=null;
function hlText(txt,q){ txt=String(txt||''); var i=normQ(txt).indexOf(normQ(q));
  if(i<0) return esc(txt.slice(0,90));
  if(i>28){ txt='…'+txt.slice(i-18); i=19; }
  return esc(txt.slice(0,i))+'<mark>'+esc(txt.slice(i,i+q.length))+'</mark>'+esc(txt.slice(i+q.length,i+q.length+70)); }
function searchResHTML(){
  var q=(S.cq||'').trim(), ql=normQ(q), arr=Array.isArray(cache.chats)?cache.chats:[];
  var chats=arr.filter(function(x){ return normQ(chatName(x)).indexOf(ql)>=0||normQ(x.other_handle||'').indexOf(ql)>=0; }).slice(0,8);
  var out='<div class="sec"><h2>'+t('chats')+'</h2>'+(chats.length?'<div class="chatl">'+chats.map(rowHTML).join('')+'</div>':'<p class="sub">'+t('m_find_none')+'</p>')+'</div>';
  var s=cleanQ(q), pr=s.length<2?null:(PEOPLEQ[s]||'loading');
  if(pr==='loading') searchPeople(q,function(){ repaintSearch(); });
  out+='<div class="sec"><h2>'+t('m_people')+'</h2>'+(pr===null?'<p class="sub">'+t('rv_min')+'</p>':pr==='loading'?loadingBox():peopleResHTML(pr,'dm'))+'</div>';
  if(V36&&q.length>=2){
    var mr=MSQ[q];
    if(mr===undefined){ MSQ[q]='loading'; sb.rpc('search_messages',{p_q:q}).then(function(r){ MSQ[q]=r.error?[]:(r.data||[]); repaintSearch(); },function(){ MSQ[q]=[]; repaintSearch(); }); mr='loading'; }
    out+='<div class="sec"><h2>'+t('m_msgs')+'</h2>'+(mr==='loading'?loadingBox():mr.length?'<div class="chatl">'+mr.map(function(m){
      var ch=arr.filter(function(x){ return x.conversation_id===m.conversation_id; })[0], nm=ch?chatName(ch):'Chat';
      var who=m.sender===S.user.id?t('you_')+': ':(ch&&ch.is_group&&m.sender_name?m.sender_name+': ':'');
      return '<a class="crow msr" href="#chat-'+m.conversation_id+'" data-act="c-jumpto" data-id="'+m.message_id+'">'+(ch&&!ch.is_group?av({display_name:nm,avatar_url:AVA[ch.other_id]},44):av({display_name:nm},44))+
        '<div class="grow"><strong>'+esc(nm)+'</strong><p><span class="cl">'+esc(who)+hlText(m.body,q)+'</span><span class="ct"> · '+esc(ago(m.created_at))+'</span></p></div></a>'; }).join('')+'</div>':'<p class="sub">'+t('m_find_none')+'</p>')+'</div>';
  }
  return out;
}
function repaintSearch(){ var r=document.getElementById('cq-res'); if(r) r.innerHTML=searchResHTML(); }
function viewRequests(){
  if(!S.user){ setTimeout(function(){ needLogin(); },0); return loadingBox(); }
  var c=cache.chats; if(c===null){ loadChats(); c='loading'; }
  var list=Array.isArray(c)?c.filter(function(x){ return x.is_request&&x.last_id; }):[];
  return '<a class="back" href="#connect">← '+t('chats')+'</a><h1>'+t('m_req_t')+'</h1><p class="sub">'+t('m_req_sub')+'</p><div class="sec">'+
    (c==='loading'?loadingBox():list.length?'<div class="chatl">'+list.map(rowHTML).join('')+'</div>':emptyBox(t('m_req_none')))+'</div>'+rowMenuHTML();
}
function viewArchive(){
  if(!S.user){ setTimeout(function(){ needLogin(); },0); return loadingBox(); }
  var c=cache.chats; if(c===null){ loadChats(); c='loading'; }
  var list=Array.isArray(c)?c.filter(function(x){ return x.archived_at&&!x.is_request; }):[];
  return '<a class="back" href="#connect">← '+t('chats')+'</a><h1>'+t('m_arch')+'</h1><div class="sec">'+
    (c==='loading'?loadingBox():list.length?'<div class="chatl">'+list.map(rowHTML).join('')+'</div>':emptyBox(t('m_arch_none')))+'</div>'+rowMenuHTML();
}
function viewNewMsg(){
  if(!S.user){ setTimeout(function(){ needLogin(); },0); return loadingBox(); }
  ensureConnect();
  var ppl=crewPeople();
  return '<a class="back" href="#connect">← '+t('chats')+'</a><h1>'+t('m_new')+'</h1>'+peopleSearchBox('rv-q','dm',S.rvQ||'')+
    '<div class="row" style="margin:14px 0 0"><a class="btn small" href="#newgroup">+ '+t('grp_new')+'</a></div>'+
    '<div class="sec"><h2>'+t('m_sugg')+'</h2>'+(cache.connect==='loading'&&!ppl.length?loadingBox():ppl.length?'<div class="people">'+ppl.map(function(x){
      var evs=x.ev.map(evt).filter(Boolean).sort(function(a,b){ return a.off-b.off; });
      return personRow(x.p,(isOnline(x.p.id)?'<span class="ontxt">'+t('m_online')+'</span> · ':'')+(evs.length?t('goes_to')+' '+esc(evs.map(function(e){ return e.title; }).join(', ')):'@'+esc(x.p.handle)),true,evs.length&&!hasDm(x.p.id)?t('ice_ev',{e:evs[0].title}):null); }).join('')+'</div>':emptyBox(t('conn_fol_none')))+'</div>';
}
/* ---------- Crew finder & chat ---------- */
function ago(iso){
  var m=Math.round((Date.now()-new Date(iso).getTime())/60000);
  if(m<1) return S.lang==='de'?'gerade':'now';
  if(m<60) return m+' min';
  var h=Math.round(m/60); if(h<24) return h+' h';
  var p=berlinParts(new Date(iso)); return p.date;
}
function loadCrew(id){
  cache.crew[id]='loading';
  data(sb.from('crew_posts').select('id,author,body,created_at,profiles(handle,display_name,avatar_url,city,verified)').eq('event_id',id).order('created_at',{ascending:false}).limit(60))
    .then(function(r){ cache.crew[id]=r||[]; if(location.hash==='#event-'+id) render(false); })
    .catch(function(err){ cache.crew[id]='error'; if(location.hash==='#event-'+id) render(false); fail(err); });
}
function crewHTML(e){
  var head='<div class="sec crew"><h2>'+t('crew_find')+'</h2><p class="sub">'+t('crew_find_sub')+'</p>'+
    '<div class="row" style="margin-bottom:12px"><button type="button" class="btn primary" data-act="joingrp" data-id="'+e.id+'">'+t('crew_group_join')+'</button><a class="btn" href="#sendev-'+e.id+'">'+t('send_to_chat')+'</a></div>';
  if(!S.user){ var cn=(CREWN[e.id]&&CREWN[e.id].c)||0; return head+'<div class="empty">'+(cn?'<b>'+t('crew_cnt',{n:cn})+'.</b> ':'')+'<a class="link" href="#login" data-act="loginhere">'+t('crew_login')+'</a></div></div>'; }
  var list=cache.crew[e.id];
  if(list===undefined){ loadCrew(e.id); list='loading'; }
  if(list==='loading') return head+loadingBox()+'</div>';
  if(list==='error') return head+errBox()+'</div>';
  var mine=list.filter(function(x){ return x.author===S.user.id; })[0];
  var form=mine?'':'<form class="form" data-form="crew" data-id="'+e.id+'" style="margin:10px 0 14px"><label class="sr" for="crew-b">'+t('crew_find')+'</label><textarea id="crew-b" name="body" maxlength="280" minlength="2" required placeholder="'+esc(t('crew_ph'))+'"></textarea><div><button class="btn primary" type="submit">'+t('crew_post')+'</button></div></form>';
  var items=list.length?'<div class="people">'+list.map(function(x){
    var p=x.profiles||{display_name:'Raver',handle:''}, own=x.author===S.user.id;
    return '<div class="person crewpost">'+av(p)+'<div class="grow"><strong>'+(p.handle?'<a href="#u-'+esc(p.handle)+'">'+esc(p.display_name)+'</a>':esc(p.display_name))+(p.verified?VB:'')+'</strong>'+
      '<p class="meta">'+(own?t('crew_mine')+' · ':'')+(p.city?esc(p.city)+' · ':'')+esc(ago(x.created_at))+'</p><p class="body">'+esc(x.body)+'</p></div>'+
      (own?'<button type="button" class="btn small" data-act="crewdel" data-id="'+x.id+'" data-ev="'+e.id+'">'+t('crew_del')+'</button>'
          :'<button type="button" class="btn small primary" data-act="dm" data-id="'+esc(x.author)+'">'+t('msg_btn')+'</button>')+'</div>';
  }).join('')+'</div>':emptyBox(t('crew_none'));
  return head+form+items+'</div>';
}

function loadRides(id){
  cache.rides[id]='loading';
  data(sb.from('rides').select('id,driver,from_city,departs_at,seats,note,profiles(handle,display_name,avatar_url,verified)').eq('event_id',id).order('departs_at',{ascending:true}).limit(50))
    .then(function(r){ cache.rides[id]=r||[]; if(location.hash==='#event-'+id) render(false); })
    .catch(function(err){ cache.rides[id]='error'; if(location.hash==='#event-'+id) render(false); fail(err); });
}
function ridesHTML(e){
  var v=venue(e.v);
  var head='<div class="sec rides"><h2>'+t('ride_t')+'</h2><p class="sub">'+t('ride_sub')+'</p>';
  if(!S.user) return head+'<div class="empty"><a class="link" href="#login" data-act="loginhere">'+t('ride_login')+'</a></div></div>';
  var list=cache.rides[e.id];
  if(list===undefined){ loadRides(e.id); list='loading'; }
  if(list==='loading') return head+loadingBox()+'</div>';
  if(list==='error') return head+errBox()+'</div>';
  var mine=list.filter(function(x){ return x.driver===S.user.id; })[0];
  var d=dayOf(e.off), dd=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  var form=mine?'':'<details class="more"><summary>'+t('ride_open')+'</summary><form class="form" data-form="ride" data-id="'+e.id+'" style="margin-top:8px">'+
    '<div class="form2"><div class="field"><label for="r-from">'+t('ride_from')+'</label><input id="r-from" name="from" type="text" minlength="2" maxlength="60" required value="'+esc((S.me&&S.me.city)||S.homeCity||'')+'"></div>'+
    '<div class="field"><label for="r-when">'+t('ride_when')+'</label><input id="r-when" name="when" type="datetime-local" required value="'+dd+'T21:00"></div></div>'+
    '<div class="form2"><div class="field"><label for="r-seats">'+t('ride_seats')+'</label><select id="r-seats" name="seats">'+[1,2,3,4,5,6,7,8].map(function(n){ return '<option'+(n===3?' selected':'')+'>'+n+'</option>'; }).join('')+'</select></div>'+
    '<div class="field"><label for="r-note">'+t('ride_note')+'</label><input id="r-note" name="note" type="text" maxlength="200" placeholder="'+esc(t('ride_note_ph'))+'"></div></div>'+
    '<div><button class="btn primary" type="submit">'+t('ride_offer')+'</button></div></form></details>';
  var items=list.length?'<div class="people">'+list.map(function(x){
    var p=x.profiles||{display_name:'Raver',handle:''}, own=x.driver===S.user.id;
    return '<div class="person crewpost">'+av(p)+'<div class="grow"><strong>'+esc(t('ride_line',{from:x.from_city,to:v?v.city:''}))+'</strong>'+
      '<p class="meta">'+(own?t('ride_mine')+' · ':'')+esc(new Date(x.departs_at).toLocaleString(locale(),{timeZone:'Europe/Berlin',weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))+' · '+(x.seats===1?t('ride_seat_1'):t('ride_seats_n',{n:x.seats}))+' · '+(p.handle?'<a href="#u-'+esc(p.handle)+'">'+esc(p.display_name)+'</a>':esc(p.display_name))+(p.verified?VB:'')+'</p>'+
      (x.note?'<p class="body">'+esc(x.note)+'</p>':'')+'</div>'+
      (own?'<button type="button" class="btn small" data-act="ridedel" data-id="'+x.id+'" data-ev="'+e.id+'">'+t('crew_del')+'</button>'
          :'<button type="button" class="btn small primary" data-act="dm" data-id="'+esc(x.driver)+'">'+t('msg_btn')+'</button>')+'</div>';
  }).join('')+'</div>':emptyBox(t('ride_none'));
  return head+items+form+'</div>';
}
/* Chatliste: my_inbox (DB 036) mit Stumm/Angepinnt/Archiv/Anfrage, sonst my_chats2 (033) */
function normChat(x){
  if(!('is_request' in x)){ x.is_request=false; x.muted=false; x.pinned_at=null; x.archived_at=null; x.last_kind='text'; x.last_deleted=false; x.last_id=x.last_at?0:null; x.other_avatar=null; }
  if(x.other_avatar&&x.other_id) AVA[x.other_id]=x.other_avatar;
  return x;
}
function fetchChats(){
  var p=V36===false?Promise.reject({skip:true}):sb.rpc('my_inbox').then(function(r){ if(r.error) throw r.error; V36=true; return r.data||[]; });
  return p.catch(function(err){
    var missing=err&&(err.skip||err.code==='PGRST202'||err.code==='42883'||/my_inbox/.test(err.message||''));
    if(!missing) throw err;
    V36=false; return data(sb.rpc('my_chats2'));
  }).then(function(rows){ return (rows||[]).map(normChat); });
}
function badgeCount(){ return Array.isArray(cache.chats)?cache.chats.reduce(function(a,c){ return a+(c.unread>0&&!c.muted&&!c.is_request&&!c.archived_at?c.unread:0); },0):0; }
function setChats(rows){
  cache.chats=rows; S.unread=badgeCount(); updateBell(); updateTabDot();
  loadAvatars(rows.map(function(c){ return c.other_id; }));
  loadActivity(rows.map(function(c){ return c.other_id; }));
}
function sortChats(){ if(!Array.isArray(cache.chats)) return;
  cache.chats.sort(function(a,b){ var pa=a.pinned_at?1:0, pb=b.pinned_at?1:0; if(pa!==pb) return pb-pa;
    return new Date(b.last_at||b.created_at||0)-new Date(a.last_at||a.created_at||0); }); }
function isListHash(){ return /^#(connect|chats|requests|archive|inbox)$/.test(location.hash); }
function loadChats(){
  cache.chats='loading';
  fetchChats().then(function(r){ setChats(r); render(false); }).catch(function(err){ cache.chats=[]; fail(err); render(false); });
}
var AVA={};
function loadAvatars(ids){ ids=(ids||[]).filter(function(id){ return id&&!(id in AVA); }); if(!ids.length) return;
  ids.forEach(function(id){ AVA[id]=null; });
  data(sb.from('profiles').select('id,avatar_url').in('id',ids)).then(function(r){ var any=false; r.forEach(function(p){ if(p.avatar_url){ AVA[p.id]=p.avatar_url; any=true; } }); if(any) render(false); }).catch(function(){}); }
function chatAv(x,nm,size){ size=size||40;
  if(x.event_id){ var e=evt(x.event_id); if(e){ var d=dayOf(e.off); return '<span class="evav" style="--s:'+size+'px" aria-hidden="true"><b>'+d.getDate()+'</b><small>'+esc(fmtMonth(d))+'</small></span>'; } }
  return x.is_group?av({display_name:nm},size):avDot({display_name:nm,avatar_url:AVA[x.other_id]},size,x.other_id); }
function chatPreview(x){
  if(x.last_deleted) return t('m_unsent');
  if(x.last_kind==='image') return '📷 '+t('m_img');
  if(x.last_kind==='voice') return '🎤 '+t('m_voice');
  return x.last_body?msgPreview(x.last_body):'';
}
/* Zeile wie im Insta-Postfach: großes Bild (Online-Punkt), fett bei Ungelesenem, Vorschau · Zeit, Symbole, roter Punkt.
   ⋯ öffnet Anpinnen/Stumm/Archiv/Löschen (auch langes Drücken oder Rechtsklick). */
function rowHTML(x){
  var nm=chatName(x), pv=chatPreview(x), typ=typingNames(x.conversation_id);
  var last=typ.length?(x.is_group?t('m_typing_n',{n:typ[0]}):t('m_typing')):
    pv?((x.last_sender===S.user.id?t('you_')+': ':(x.is_group&&x.last_sender_name?x.last_sender_name+': ':''))+pv):(x.is_group?t('members_n',{n:x.members||1}):t('chat_start'));
  if(!typ.length&&x.unread>1) last=t('unread_n',{n:x.unread});
  var un=x.unread>0&&!x.muted;
  return '<div class="crow'+(x.unread?' un':'')+(typ.length?' typ':'')+'" data-cid="'+x.conversation_id+'"><a class="cmain" href="#chat-'+x.conversation_id+'">'+chatAv(x,nm,54)+
    '<div class="grow"><strong>'+esc(nm)+(x.other_verified?VB:'')+(x.is_group?' <span class="tag">'+t(x.event_id?'crew_group':'grp_tag')+'</span>':'')+'</strong>'+
    '<p><span class="cl">'+esc(String(last).slice(0,90))+'</span>'+(x.last_at&&!typ.length?'<span class="ct"> · '+esc(ago(x.last_at))+'</span>':'')+'</p></div>'+
    '<span class="cmeta">'+(x.pinned_at?'<i class="cico" title="'+esc(t('m_pinned'))+'">'+IC.pin+'<span class="sr">'+t('m_pinned')+'</span></i>':'')+
      (x.muted?'<i class="cico" title="'+esc(t('m_muted'))+'">'+IC.mute+'<span class="sr">'+t('m_muted')+'</span></i>':'')+
      (un?'<b class="udot" aria-label="'+esc(t('unread_n',{n:x.unread}))+'"></b>':'')+'</span></a>'+
    (V36?'<button type="button" class="cmore" data-act="c-rowmenu" data-id="'+x.conversation_id+'" aria-label="'+esc(t('m_opts',{n:nm}))+'" aria-haspopup="dialog">'+IC.more+'</button>':'')+'</div>';
}
function chatName(x){ var e=x.is_group&&!x.title&&x.event_id?evt(x.event_id):null; return x.is_group?(x.title||(e&&e.title)||t('crew_group')):(x.other_name||('@'+(x.other_handle||''))); }
function chatRow(cid){ return Array.isArray(cache.chats)?(cache.chats.filter(function(x){ return x.conversation_id===cid; })[0]||null):null; }
/* Menü (Sheet) unten: für eine Chat-Zeile oder eine Nachricht */
function sheetHTML2(label,head,items,extra){
  return '<div class="msheet-bg" data-act="c-sclose"></div><div class="msheet" role="dialog" aria-modal="true" aria-label="'+esc(label)+'">'+(head||'')+
    '<div class="msheet-l">'+items.map(function(it){ return '<button type="button" class="'+(it[3]||'')+'" data-act="'+it[0]+'" data-id="'+esc(it[4])+'"><span class="mi" aria-hidden="true">'+it[1]+'</span>'+esc(it[2])+'</button>'; }).join('')+'</div>'+
    (extra||'')+'<button type="button" class="msheet-x" data-act="c-sclose">'+t('m_cancel')+'</button></div>';
}
function rowMenuHTML(){
  if(!S.rowMenu) return ''; var x=chatRow(S.rowMenu); if(!x) return ''; var id=x.conversation_id;
  var items=[[x.pinned_at?'c-unpin':'c-pin',IC.pin,t(x.pinned_at?'m_unpin':'m_pin'),'',id],[x.muted?'c-unmute':'c-mute',IC.mute,t(x.muted?'m_unmute':'m_mute'),'',id]];
  if(x.unread) items.push(['c-read','✓',t('m_markread'),'',id]);
  items.push([x.archived_at?'c-unarch':'c-arch','▤',t(x.archived_at?'m_unarchive':'m_archive'),'',id]);
  items.push(['c-delete','✕',t('m_delete'),'danger',id]);
  return sheetHTML2(t('m_opts',{n:chatName(x)}),'<p class="msheet-t">'+esc(chatName(x))+'</p>',items);
}
/* Sticker und GIFs stehen als Kürzel im Text: [[sticker:bin_da]] bzw. [[gif:<GIPHY-ID>]].
   So braucht es keine neue Spalte in der Datenbank, und aus dem Text wird nie eine beliebige Bild-URL. */
var STICKERS=['bin_da','wo','bar','floor','after','wasser','akku','raus','garderobe','bahn','home','bass'];
var GIPHY_KEY=''; /* Jannik: öffentlichen GIPHY-API-Key (developers.giphy.com) hier eintragen, dann erscheint der GIF-Knopf */
function msgKind(body){ var b=(body||'').trim(), m;
  if((m=/^\[\[sticker:([a-z_]+)\]\]$/.exec(b))&&STICKERS.indexOf(m[1])>=0) return {k:'stk',v:m[1]};
  if((m=/^\[\[gif:([A-Za-z0-9]{4,40})\]\]$/.exec(b))) return {k:'gif',v:m[1]};
  if((m=/^\[\[event:(\d+)\]\]$/.exec(b))) return {k:'event',v:+m[1]};
  if(b.length<=16&&/^(\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200d|\ufe0f|\s)+$/u.test(b)&&!/^[0-9#*\s]+$/.test(b)) return {k:'emoji'};
  return {k:'text'}; }
function msgPreview(body){ var k=msgKind(body); return k.k==='event'?t('event_msg'):k.k==='gif'?t('gif_prev'):k.k==='stk'?t('stk_'+k.v):body; }
function stickerHTML(k,i){ return '<span class="stk stk-'+(STICKERS.indexOf(k)%4)+'" style="--r:'+((STICKERS.indexOf(k)%3)-1)*3+'deg">'+esc(t('stk_'+k))+'</span>'; }
function gifOk(){ try{ return localStorage.getItem('rs-gif-ok')==='1'; }catch(e){ return !!S.gifOk; } }
function gifUrl(id,small){ return 'https://i.giphy.com/media/'+id+'/'+(small?'200w':'giphy')+'.webp'; }
function msgHTML(body){ var k=msgKind(body);
  if(k.k==='stk') return stickerHTML(k.v);
  if(k.k==='gif') return gifOk()?'<img class="gifmsg" src="'+gifUrl(k.v,true)+'" alt="GIF" loading="lazy" decoding="async">':
    '<button type="button" class="gifph" data-act="gifok"><strong>GIF</strong><span>'+t('gif_tap')+'</span><small>'+t('gif_tap_sub')+'</small></button>';
  if(k.k==='emoji') return '<p class="bigemo">'+esc(body.trim())+'</p>';
  if(k.k!=='event') return '<p>'+linkify(String(body||''))+'</p>';
  var e=evt(k.v); if(!e) return '<p>'+t('event_gone')+'</p>'; var v=venue(e.v);
  return '<a class="evmsg" href="#event-'+e.id+'"><small>'+esc(fmtShort(new Date(e.date+'T12:00:00')))+(e.time?' · '+esc(e.time):'')+'</small><strong>'+esc(e.title)+'</strong><span>'+esc(v.name)+'</span></a>'+
    (e.ticket?'<a class="btn small" href="'+esc(e.ticket)+'" target="_blank" rel="noopener">'+t('get_tix')+' ↗</a>':''); }
/* Sticker-/GIF-Fach über der Eingabe (Overlay wie bei Instagram) */
var GIFS={q:null,items:null,err:false}, GIFT=null;
function gifSearch(q){
  if(!GIPHY_KEY) return;
  q=(q||'').trim(); GIFS.q=q; GIFS.err=false;
  var u='https://api.giphy.com/v1/gifs/'+(q?'search':'trending')+'?api_key='+encodeURIComponent(GIPHY_KEY)+'&limit=24&rating=pg-13&bundle=messaging_non_clips'+(q?'&lang='+S.lang+'&q='+encodeURIComponent(q.slice(0,50)):'');
  fetch(u).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }).then(function(j){
    if(GIFS.q!==q) return;
    GIFS.items=(j.data||[]).map(function(g){ return g.id; }).filter(function(id){ return /^[A-Za-z0-9]{4,40}$/.test(id); });
    if(S.tray==='gif') renderTray();
  }).catch(function(){ if(GIFS.q===q){ GIFS.err=true; GIFS.items=[]; if(S.tray==='gif') renderTray(); } });
}
function trayHTML(){
  if(!S.tray) return '';
  var tabs='<div class="traytabs" role="tablist"><button type="button" role="tab" data-act="tray" data-t="stk" aria-selected="'+(S.tray==='stk')+'">'+t('stk_t')+'</button>'+
    (GIPHY_KEY?'<button type="button" role="tab" data-act="tray" data-t="gif" aria-selected="'+(S.tray==='gif')+'">'+t('gif_t')+'</button>':'')+
    '<button type="button" role="tab" data-act="tray" data-t="ev" aria-selected="'+(S.tray==='ev')+'">'+t('m_events')+'</button>'+
    '<button type="button" class="trayx" data-act="tray" data-t="" aria-label="'+esc(t('tray_x'))+'">✕</button></div>';
  var body;
  if(S.tray==='gif'){
    var g=GIFS.items===null?loadingBox():GIFS.err?'<p class="sub">'+t('gif_err')+'</p>':!GIFS.items.length?'<p class="sub">'+t('gif_none')+'</p>':
      '<div class="gifgrid">'+GIFS.items.map(function(id){ return '<button type="button" data-act="sendgif" data-id="'+id+'" aria-label="GIF"><img src="'+gifUrl(id,true)+'" alt="" loading="lazy" decoding="async"></button>'; }).join('')+'</div>';
    body='<label class="sr" for="gif-q">'+t('gif_ph')+'</label><input id="gif-q" type="search" placeholder="'+esc(t('gif_ph'))+'" value="'+esc(GIFS.q||'')+'" autocomplete="off">'+
      '<div class="trayscroll">'+g+'</div><p class="traynote"><b>'+t('gif_by')+'</b> · '+t('gif_note')+'</p>';
  } else if(S.tray==='ev'){ /* Event als Karte teilen: deine kommenden Events (Ich gehe hin + Gemerkt) */
    var evl=S.going.concat(S.saved.filter(function(x){ return !has(S.going,x); })).map(evt).filter(function(e){ return e&&upcoming(e); }).sort(function(a,b){ return a.off-b.off; }).slice(0,20);
    body='<div class="trayscroll">'+(evl.length?'<div class="evpick">'+evl.map(function(e){ var v=venue(e.v), d=dayOf(e.off); return '<button type="button" data-act="c-sendev" data-id="'+e.id+'"><span class="evav" style="--s:40px" aria-hidden="true"><b>'+d.getDate()+'</b><small>'+esc(fmtMonth(d))+'</small></span><span class="grow"><strong>'+esc(e.title)+'</strong><small>'+esc(v?v.name:'')+'</small></span></button>'; }).join('')+'</div>':'<p class="sub">'+t('m_ev_none')+'</p>')+'</div>';
  } else {
    body='<div class="trayscroll"><div class="stkgrid">'+STICKERS.map(function(k){ return '<button type="button" data-act="sendstk" data-id="'+k+'">'+stickerHTML(k)+'</button>'; }).join('')+'</div></div>';
  }
  return '<div class="tray" id="tray" role="dialog" aria-label="'+esc(t('tray_open'))+'">'+tabs+body+'</div>';
}
function renderTray(){ var tr=document.getElementById('tray'); if(!tr){ render(false); return; }
  var foc=document.activeElement&&document.activeElement.id, sel=foc==='gif-q'?document.activeElement.selectionStart:null;
  tr.outerHTML=trayHTML(); var gq=document.getElementById('gif-q'); if(foc==='gif-q'&&gq){ gq.focus(); try{ gq.setSelectionRange(sel,sel); }catch(e){} } }
var CHATPOLL=null;
function chatCid(){ var m=/^#chat-(\d+)$/.exec(location.hash); return m?+m[1]:0; }
function msgCols(){ return V36?'id,sender,body,created_at,kind,media_path,media_meta,reply_to,edited_at,deleted_at,forwarded,profiles!messages_sender_fkey(display_name,avatar_url,handle)':'id,sender,body,created_at,profiles!messages_sender_fkey(display_name,avatar_url,handle)'; }
function memCols(){ return V36?'profile_id,last_read_at,seen_at,muted_until,pinned_at,archived_at,cleared_at,accepted_at,profiles(id,handle,display_name,avatar_url,verified)':'profile_id,last_read_at,profiles(id,handle,display_name,avatar_url,verified)'; }
function findMsg(c,id){ if(!c||typeof c!=='object') return null; var s=String(id), all=c.msgs.concat(c.pend||[]);
  for(var i=0;i<all.length;i++) if(String(all[i].id)===s) return all[i]; return (c.extra&&c.extra[s])||null; }
/* Bilder/Sprachnachrichten liegen im privaten Bucket chat-media: kurzlebige signierte Links (1 Std.) */
var MEDIA={};
function mediaUrl(path){ var x=path&&MEDIA[path]; return x&&x.exp>Date.now()?x.url:null; }
function ensureUrls(paths){
  var need=(paths||[]).filter(function(p){ return p&&!mediaUrl(p); }).filter(function(p,i,a){ return a.indexOf(p)===i; });
  if(!need.length||!sb.storage) return Promise.resolve(false);
  return sb.storage.from('chat-media').createSignedUrls(need,3600).then(function(r){ var any=false;
    (r.data||[]).forEach(function(x){ if(x&&x.signedUrl&&x.path){ MEDIA[x.path]={url:x.signedUrl,exp:Date.now()+3300e3}; any=true; } }); return any; }).catch(function(){ return false; });
}
/* Ein Chat: Nachrichten (neueste 300), Mitglieder (Gesehen, eigene Einstellungen), Emoji-Reaktionen.
   Mitglieder und Reaktionen sind optional: fehlen sie, läuft der Chat trotzdem. */
function loadChat(cid,quiet){
  if(!quiet) cache.chat[cid]=cache.chat[cid]||'loading';
  var pre=V36===null?fetchChats().then(setChats).catch(noop):Promise.resolve();
  return pre.then(function(){ return Promise.all([
    data(sb.from('messages').select(msgCols()).eq('conversation_id',cid).order('created_at',{ascending:false}).limit(300)),
    data(sb.from('conversation_members').select(memCols()).eq('conversation_id',cid)).catch(function(){ return null; })
  ]); }).then(function(r){
    var msgs=r[0].slice().reverse(), mem=r[1]||[], mine=mem.filter(function(m){ return m.profile_id===S.user.id; })[0]||null;
    if(mine&&mine.cleared_at){ var ca=new Date(mine.cleared_at).getTime(); msgs=msgs.filter(function(m){ return new Date(m.created_at).getTime()>ca; }); }
    var ids=msgs.slice(-150).filter(function(m){ return !m.deleted_at; }).map(function(m){ return m.id; });
    var byId={}; msgs.forEach(function(m){ byId[m.id]=m; });
    var missing=msgs.map(function(m){ return m.reply_to; }).filter(function(x){ return x&&!byId[x]; });
    var prev=cache.chat[cid], extra=(prev&&typeof prev==='object'&&prev.extra)||{};
    missing=missing.filter(function(x){ return !extra[x]; });
    return Promise.all([
      ids.length?data(sb.from('message_reactions').select('message_id,profile_id,emoji').in('message_id',ids)).catch(function(){ return []; }):Promise.resolve([]),
      missing.length?data(sb.from('messages').select(msgCols()).in('id',missing.slice(0,40))).catch(function(){ return []; }):Promise.resolve([])
    ]).then(function(x){
      var reac=x[0]; x[1].forEach(function(m){ extra[m.id]=m; });
      var by={}; reac.forEach(function(y){ (by[y.message_id]=by[y.message_id]||[]).push(y); });
      prev=cache.chat[cid];
      var pend=((prev&&typeof prev==='object'&&prev.pend)||[]).filter(function(p){ return !p.done; });
      var sig=msgs.length+':'+(msgs.length?msgs[msgs.length-1].id:0)+':'+pend.length+':'+JSON.stringify(reac)+':'+
        mem.map(function(m){ return m.profile_id+m.last_read_at+(m.seen_at||'')+(m.muted_until||'')+(m.pinned_at||''); }).join(',')+':'+
        msgs.map(function(m){ return (m.edited_at||'')+(m.deleted_at||''); }).join('');
      var changed=!prev||typeof prev!=='object'||prev.sig!==sig;
      cache.chat[cid]={msgs:msgs,mem:mem,mine:mine,reac:by,sig:sig,pend:pend,extra:extra,other:chatRow(cid)||(prev&&prev.other)||null};
      var row=chatRow(cid);
      if(location.hash==='#chat-'+cid&&document.visibilityState!=='hidden') markRead(cid,msgs,mine,row);
      var paths=msgs.concat(Object.keys(extra).map(function(k){ return extra[k]; })).filter(function(m){ return m.media_path&&!m.deleted_at; }).map(function(m){ return m.media_path; });
      ensureUrls(paths).then(function(any){ if(any&&/^#chat(info)?-/.test(location.hash)){ cache.chat[cid].sig=''; keepRender(); } });
      if(changed&&(location.hash==='#chat-'+cid||location.hash==='#chatinfo-'+cid)) keepRender();
    });
  });
}
/* Neu zeichnen und unten bleiben, wenn man unten war */
function keepRender(){ var fresh=!document.getElementById('msgs'), atEnd=fresh||chatAtEnd(), y=window.scrollY; render(false);
  if(fresh&&S.jump!=null&&chatCid()){ var j=S.jump; setTimeout(function(){ jumpTo(j); },30); }
  else if(atEnd&&chatCid()) chatToEnd(); else window.scrollTo(0,y); }
/* Gelesen: last_read_at für den Ungelesen-Zähler, seen_at nur mit Lesebestätigung an und nicht bei offenen Anfragen */
function markRead(cid,msgs,mine,row){
  var lastIn=msgs.filter(function(m){ return m.sender!==S.user.id; }).pop(); if(!lastIn) return;
  var li=new Date(lastIn.created_at), wantSeen=V36===true&&setOn('read_receipts')&&!(row&&row.is_request), patch={};
  if(!mine||li>new Date(mine.last_read_at)) patch.last_read_at=new Date().toISOString();
  if(wantSeen&&(!mine||!mine.seen_at||li>new Date(mine.seen_at))) patch.seen_at=new Date().toISOString();
  if(!Object.keys(patch).length) return;
  if(mine){ for(var k in patch) mine[k]=patch[k]; }
  sb.from('conversation_members').update(patch).eq('conversation_id',cid).eq('profile_id',S.user.id).then(noop,noop);
  if(row&&row.unread){ row.unread=0; S.unread=badgeCount(); updateTabDot(); updateBell(); }
}
/* Gemeinsame Events im 1:1-Chat: wohin geht die andere Person auch? */
var COMMON={};
function commonEvents(uid){
  if(COMMON[uid]===undefined){ COMMON[uid]=[];
    data(sb.from('attendance').select('event_id').eq('profile_id',uid)).then(function(r){
      COMMON[uid]=r.map(function(x){ return x.event_id; }).filter(function(id){ return has(S.going,id)&&evt(id); });
      if(COMMON[uid].length&&/^#chat-/.test(location.hash)) keepRender(); }).catch(function(){}); }
  return COMMON[uid].map(evt).filter(Boolean).sort(function(a,b){ return a.off-b.off; });
}
/* Tippt gerade: privater Realtime-Kanal chat:<id> (DB 036, nur Mitglieder). Ohne 036 kommt einfach nichts an. */
var TYP={ch:null,cid:0,last:0}, TYPING={};
function joinTyping(cid){
  if(TYP.cid===cid||!sb.channel||!S.user) return;
  leaveTyping(); TYP.cid=cid;
  try{
    TYP.ch=sb.channel('chat:'+cid,{config:{private:true,broadcast:{self:false}}})
      .on('broadcast',{event:'typing'},function(msg){ var p=(msg&&msg.payload)||{};
        if(!p.u||p.u===S.user.id||(Array.isArray(BLOCKS)&&BLOCKS.some(function(b){ return b.blocked===p.u; }))) return;
        var m=TYPING[cid]=TYPING[cid]||{};
        if(p.stop) delete m[p.u]; else m[p.u]={n:String(p.n||'').slice(0,40),until:Date.now()+5000};
        paintTyping(); setTimeout(paintTyping,5200); })
      .subscribe();
  }catch(e){ TYP.ch=null; }
}
function leaveTyping(){ if(TYP.ch){ try{ sb.removeChannel(TYP.ch); }catch(e){} } TYP={ch:null,cid:0,last:0}; }
function sendTyping(stop){
  if(!TYP.ch||!S.user) return; var now=Date.now();
  if(!stop&&now-TYP.last<2500) return; if(stop&&!TYP.last) return; TYP.last=stop?0:now;
  try{ TYP.ch.send({type:'broadcast',event:'typing',payload:{u:S.user.id,n:(S.me&&S.me.display_name)||'',stop:!!stop}}); }catch(e){}
}
function typingNames(cid){ var m=TYPING[cid]||{}, out=[], now=Date.now(); for(var k in m){ if(m[k].until>now) out.push(m[k].n||'…'); } return out; }
function paintTyping(){
  var cid=chatCid(); if(!cid) return;
  var n=typingNames(cid), el=document.getElementById('typing');
  if(el){ var was=!el.hidden, atE=chatAtEnd(); el.hidden=!n.length; if(n.length&&!was&&atE) chatToEnd(); }
  var st=document.getElementById('chstat'); if(st) st.textContent=chStatusText(cid);
  var sr=document.getElementById('typing-sr'); if(sr) sr.textContent=n.length?t('m_typing_n',{n:n.join(', ')}):'';
}
function chStatusText(cid){
  var o=chatRow(cid), c=cache.chat[cid], grp=!!(o&&o.is_group), n=typingNames(cid);
  if(n.length) return grp?t('m_typing_n',{n:n[0]}):t('m_typing');
  var uid=o&&!grp?o.other_id:null; if(uid&&ACT[uid]){ var a=actText(uid); if(a) return a; }
  if(grp) return t('members_n',{n:(c&&c.mem&&c.mem.length)||o.members||1});
  return o&&o.other_handle?'@'+o.other_handle:'';
}
/* Live: neue/geänderte Nachrichten, Reaktionen und „Gesehen“ über Supabase Realtime (beachtet RLS).
   Ohne Realtime übernimmt das Nachladen alle paar Sekunden. */
var RT=null, RUQ=null;
function refreshUnread(cb){
  if(!S.user) return;
  fetchChats().then(function(r){ setChats(r); if(isListHash()) render(false); if(cb) cb(); },noop);
}
function refreshSoon(){ clearTimeout(RUQ); RUQ=setTimeout(function(){ refreshUnread(); },400); }
function notifyMsg(ch,m,body){
  if(!document.hidden||!('Notification' in window)||Notification.permission!=='granted'||!setOn('notify_messages')) return;
  var who=ch.is_group?((m.sender===ch.last_sender&&ch.last_sender_name)||''):'';
  var opts={body:(who?who+': ':'')+String(body||'').slice(0,120),tag:'chat-'+ch.conversation_id,icon:'icon-192.png',badge:'icon-192.png',data:{url:'#chat-'+ch.conversation_id}};
  var plain=function(){ try{ var n=new Notification(chatName(ch),opts); n.onclick=function(){ window.focus(); location.hash=opts.data.url; n.close(); }; }catch(e){} };
  if(navigator.serviceWorker&&navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(function(reg){ return reg.showNotification(chatName(ch),opts); }).catch(plain);
  else plain();
}
function onMsgInsert(p){
  var m=(p&&p.new)||{}, cid=m.conversation_id;
  if(TYPING[cid]&&m.sender){ delete TYPING[cid][m.sender]; paintTyping(); }
  var here=location.hash==='#chat-'+cid&&!document.hidden;
  if(location.hash==='#chat-'+cid) loadChat(cid,true).catch(noop);
  refreshUnread(function(){
    if(m.sender===S.user.id||here) return;
    var ch=chatRow(cid); if(!ch||ch.muted||ch.is_request) return; /* stumm und Anfragen bleiben leise */
    var body=m.kind==='image'?t('m_new_photo'):m.kind==='voice'?t('m_new_voice'):msgPreview(m.body);
    if(!document.hidden&&!isListHash()) toast(t('new_msg_from',{n:chatName(ch)}));
    notifyMsg(ch,m,body);
  });
}
var LCQ=null;
function loadChatSoon(cid){ clearTimeout(LCQ); LCQ=setTimeout(function(){ if(chatCid()===cid) loadChat(cid,true).catch(noop); },500); }
var RTN=null;
function rtStart(){
  if(RT||!S.user||!sb.channel) return;
  RT=sb.channel('rs-chat-'+S.user.id)
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},onMsgInsert)
    .on('postgres_changes',{event:'UPDATE',schema:'public',table:'messages'},function(p){ var cid=p&&p.new&&p.new.conversation_id;
      if(cid&&(chatCid()===cid||location.hash==='#chatinfo-'+cid)) loadChat(cid,true).catch(noop); refreshSoon(); })
    .on('postgres_changes',{event:'*',schema:'public',table:'message_reactions'},function(){ var cid=chatCid(); if(cid) loadChatSoon(cid); })
    .on('postgres_changes',{event:'UPDATE',schema:'public',table:'conversation_members'},function(p){ var n=(p&&p.new)||{}, cid=n.conversation_id;
      if(cid&&chatCid()===cid&&n.profile_id!==S.user.id) loadChatSoon(cid); })
    .subscribe();
  /* Benachrichtigungen (z. B. „X folgt dir jetzt“) live, eigener Kanal: ohne DB 034 kommt hier nur nichts an */
  try{
    RTN=sb.channel('rs-notes-'+S.user.id)
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:'profile_id=eq.'+S.user.id},function(p){
        var nid=p&&p.new&&p.new.id;
        loadInbox().then(function(){ var n=S.notes.filter(function(x){ return x.id===nid; })[0];
          if(n&&n.kind==='follow'&&n.actor) toast(t('note_follow',{n:n.actor.display_name||('@'+n.actor.handle)})); });
      })
      .subscribe();
  }catch(e){ RTN=null; }
  refreshUnread(function(){ if(V36===true) sb.rpc('touch_active').then(noop,noop); });
}
function rtStop(){ if(RT){ try{ sb.removeChannel(RT); }catch(e){} RT=null; } if(RTN){ try{ sb.removeChannel(RTN); }catch(e){} RTN=null; } leaveTyping(); S.unread=0; V36=null; ACT={}; ACTIDS={}; TYPING={}; }
function updateTabDot(){ updateBell(); } /* Ungelesene Chats stehen jetzt am ✈-Knopf oben rechts (wie bei Instagram) */
/* Emoji-Reaktionen: eine pro Person und Nachricht (wie bei Instagram), Doppelklick = ❤️, mehr im Menü (⋯ / lang drücken) */
var REACTS=['❤️','🔥','😂','😮','🙌','👍'];
function reactHTML(m,rs){
  if(!rs||!rs.length) return '';
  var counts={}, order=[], mine=null;
  rs.forEach(function(r){ if(!counts[r.emoji]){ counts[r.emoji]=0; order.push(r.emoji); } counts[r.emoji]++; if(r.profile_id===S.user.id) mine=r.emoji; });
  return '<div class="reacts">'+order.map(function(e){ return '<button type="button" class="rchip'+(mine===e?' on':'')+'" data-act="react" data-id="'+m.id+'" data-e="'+e+'" aria-pressed="'+(mine===e)+'" aria-label="'+esc(t('react_with',{e:e}))+' ('+counts[e]+')">'+e+(counts[e]>1?' '+counts[e]:'')+'</button>'; }).join('')+'</div>';
}
function toggleReact(cid,mid,e){
  var c=cache.chat[cid]; if(!c||typeof c!=='object'||!mid) return;
  var rs=c.reac[mid]=c.reac[mid]||[], mine=rs.filter(function(r){ return r.profile_id===S.user.id; })[0], q;
  if(mine&&mine.emoji===e){ rs.splice(rs.indexOf(mine),1); q=sb.from('message_reactions').delete().eq('message_id',mid).eq('profile_id',S.user.id); }
  else if(mine){ mine.emoji=e; q=sb.from('message_reactions').update({emoji:e}).eq('message_id',mid).eq('profile_id',S.user.id); }
  else { rs.push({message_id:mid,profile_id:S.user.id,emoji:e}); q=sb.from('message_reactions').insert({message_id:mid,profile_id:S.user.id,emoji:e}); }
  S.mmenu=null; c.sig=''; buzz(); keepRender();
  data(q).then(function(){ return loadChat(cid,true); }).catch(function(err){ loadChat(cid,true).catch(noop); fail(err); });
}
function chatSep(iso){ /* Zeit als Tooltip an jeder Nachricht */
  var d=new Date(iso), p=berlinParts(d), tm=p.time, today=isoOf(0), yday=isoOf(-1);
  if(p.date===today) return t('chat_today')+' '+tm;
  if(p.date===yday) return t('chat_yday')+' '+tm;
  return fmtShort(new Date(p.date+'T12:00:00'))+' '+tm;
}
function dayLabel(date){ if(date===isoOf(0)) return t('chat_today'); if(date===isoOf(-1)) return t('chat_yday');
  var d=new Date(date+'T12:00:00'), o={weekday:'long',day:'numeric',month:'long'}; if(date.slice(0,4)!==isoOf(0).slice(0,4)) o.year='numeric';
  return d.toLocaleDateString(locale(),o); }
function chatAtEnd(){ return window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-140; }
function chatToEnd(){ window.scrollTo(0,document.documentElement.scrollHeight); }
function fmtDur(s){ s=Math.max(0,Math.round(s||0)); return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2); }
function snippet(m){ if(!m) return ''; if(m.deleted_at) return t('m_unsent'); if(m.kind==='image') return '📷 '+t('m_img'); if(m.kind==='voice') return '🎤 '+t('m_voice');
  return String(msgPreview(m.body)||'').slice(0,120); }
function quoteHTML(q,id){
  var who=q?(q.sender===S.user.id?t('you_'):((q.profiles&&(q.profiles.display_name||('@'+q.profiles.handle)))||'')):'';
  return '<button type="button" class="mquote" data-act="c-jump" data-id="'+id+'" aria-label="'+esc(t('m_jump'))+'">'+(who?'<b>'+esc(who)+'</b>':'')+'<span>'+esc(q?snippet(q):t('m_quote_gone'))+'</span></button>';
}
function imgHTML(m){ var mm=m.media_meta||{}, w=Math.max(1,+mm.w||4), h=Math.max(1,+mm.h||3), u=m.local||mediaUrl(m.media_path);
  return '<button type="button" class="mimg" data-act="c-img" data-id="'+m.id+'" aria-label="'+esc(t('m_img_open'))+'" style="aspect-ratio:'+w+'/'+h+'">'+(u?'<img src="'+esc(u)+'" alt="" loading="lazy" decoding="async">':'')+'</button>'; }
var VOICE={id:null,a:null};
function voiceHTML(m){ var d=+((m.media_meta||{}).dur)||0, pl=String(VOICE.id)===String(m.id)&&VOICE.a&&!VOICE.a.paused, seed=String(m.id).length*7, bars='';
  for(var i=0;i<26;i++){ bars+='<i style="height:'+(28+((seed+i*37+(+m.id||0)*3)%72))+'%"></i>'; }
  return '<div class="mvoice"><button type="button" class="vplay" data-act="c-play" data-id="'+m.id+'" aria-label="'+esc(t(pl?'m_voice_pause':'m_voice_play')+': '+t('m_voice')+' '+fmtDur(d))+'">'+(pl?IC.pause:IC.play)+'</button>'+
    '<span class="vbars" data-vbar="'+m.id+'" aria-hidden="true">'+bars+'</span><span class="vdur">'+fmtDur(d)+'</span></div>'; }
function playVoice(mid){
  var m=findMsg(cache.chat[chatCid()],mid); if(!m) return;
  if(String(VOICE.id)===String(mid)&&VOICE.a){ if(VOICE.a.paused) VOICE.a.play().catch(noop); else VOICE.a.pause(); paintVoice(); return; }
  if(VOICE.a){ try{ VOICE.a.pause(); }catch(e){} }
  var url=m.local||mediaUrl(m.media_path);
  if(!url){ ensureUrls([m.media_path]).then(function(ok){ if(ok) playVoice(mid); else toast(t('err_generic')); }); return; }
  var a=new Audio(url); VOICE={id:m.id,a:a};
  ['timeupdate','pause','play','ended'].forEach(function(ev){ a.addEventListener(ev,paintVoice); });
  a.play().catch(function(){ toast(t('err_generic')); }); paintVoice();
}
function paintVoice(){
  var bs=document.querySelectorAll('[data-act="c-play"]');
  for(var i=0;i<bs.length;i++){ var id=bs[i].getAttribute('data-id'), on=String(VOICE.id)===id&&VOICE.a&&!VOICE.a.paused;
    if(bs[i].getAttribute('data-on')!==String(on)){ bs[i].setAttribute('data-on',String(on)); bs[i].innerHTML=on?IC.pause:IC.play; bs[i].setAttribute('aria-label',t(on?'m_voice_pause':'m_voice_play')+': '+t('m_voice')); } }
  var bar=VOICE.id!=null&&document.querySelector('[data-vbar="'+VOICE.id+'"]');
  if(bar&&VOICE.a){ var p=VOICE.a.duration?VOICE.a.currentTime/VOICE.a.duration:0; if(VOICE.a.ended) p=0; bar.style.setProperty('--p',Math.round(p*100)+'%'); }
}
/* Links im Text klickbar (nur http/https, rel=noopener, als Nutzerinhalt markiert) */
function linkify(s){
  var re=/\b((?:https?:\/\/|www\.)[^\s<>"']{2,300})/gi, out='', last=0, m;
  while((m=re.exec(s))){ var u=m[1].replace(/[.,;:!?)\]]+$/,''), href=/^www\./i.test(u)?'https://'+u:u;
    out+=esc(s.slice(last,m.index))+'<a class="mlink" href="'+esc(href)+'" target="_blank" rel="noopener nofollow ugc">'+esc(u)+'</a>'; last=m.index+u.length; re.lastIndex=last; }
  return out+esc(s.slice(last));
}
function msgRowHTML(m,o,c){
  var me=m.sender===S.user.id, p=m.profiles||{}, del=!!m.deleted_at;
  var k=del?'del':m.kind==='image'?'img':m.kind==='voice'?'voice':msgKind(m.body).k;
  var bare=/^(stk|gif|emoji|img)$/.test(k), real=!m.tmp;
  var content=del?'<p class="mdel">'+t('m_unsent')+'</p>':k==='img'?imgHTML(m):k==='voice'?voiceHTML(m):msgHTML(m.body);
  return '<div class="mrow'+(me?' me':'')+(o.first?' gf':'')+(o.lastG?' gl':'')+(String(S.jump)===String(m.id)?' hl':'')+'"'+(real?' data-row="'+m.id+'"':'')+'>'+
    (me?'':'<span class="mav">'+(o.lastG?(p.handle?'<a href="#u-'+esc(p.handle)+'" tabindex="-1">'+av(p,28)+'</a>':av(p,28)):'')+'</span>')+
    '<div class="mcol">'+(o.grp&&!me&&o.first?'<b class="who">'+esc(p.display_name||('@'+(p.handle||'')))+'</b>':'')+
      (m.forwarded&&!del?'<span class="mfwd">↪ '+t('m_fwded')+'</span>':'')+
      (m.reply_to&&!del?quoteHTML(o.byId[m.reply_to],m.reply_to):'')+
      '<div class="mline"><div class="msg'+(me?' me':'')+(m.tmp?' tmp':'')+(bare?' bare':'')+(del?' del':'')+'"'+(real?' data-mid="'+m.id+'"':'')+' title="'+esc(chatSep(m.created_at))+'">'+content+'</div>'+
      (real&&!del?'<button type="button" class="mmore" data-act="c-mmenu" data-id="'+m.id+'" aria-label="'+esc(t('m_msg_opts'))+'" aria-haspopup="dialog">'+IC.more+'</button>':'')+'</div>'+
      (real&&!del?reactHTML(m,c.reac&&c.reac[m.id]):'')+
      (m.edited_at&&!del?'<em class="medit">'+t('m_edited')+'</em>':'')+
      (m.tmp?'<em class="medit">'+t('m_sending')+'</em>':'')+
      (o.seenTxt?'<em class="seen">'+o.seenTxt+'</em>':'')+
    '</div></div>';
}
function startChatPoll(cid){
  clearInterval(CHATPOLL);
  CHATPOLL=setInterval(function(){ if(location.hash!=='#chat-'+cid){ clearInterval(CHATPOLL); return; } if(document.visibilityState!=='hidden') loadChat(cid,true).catch(noop); },RT?15000:5000);
}
function viewChat(cid){
  if(!S.user){ setTimeout(function(){ needLogin(); },0); return loadingBox(); }
  if(S.trayCid!==cid){ S.tray=null; S.trayCid=cid; S.reply=null; S.edit=null; }
  if(V36!==null&&cache.chats===null) loadChats();
  var c=cache.chat[cid];
  if(!c){ loadChat(cid).catch(function(err){ if(cache.chat[cid]==='loading'){ cache.chat[cid]='error'; if(location.hash==='#chat-'+cid) render(false); } fail(err); }); c='loading'; }
  startChatPoll(cid); joinTyping(cid);
  if(c==='loading') return backLink()+loadingBox();
  if(c==='error') return backLink()+errBox();
  var o=chatRow(cid)||c.other;
  var mem=c.mem||[], others=mem.filter(function(m){ return m.profile_id!==S.user.id; });
  var grp=!!(o&&o.is_group)||(!o&&others.length>1);
  var op=!grp&&others[0]&&others[0].profiles?others[0].profiles:null; /* die andere Person im 1:1-Chat */
  var name=o?chatName(o):(op?(op.display_name||('@'+op.handle)):'Chat');
  var uid=!grp?((o&&o.other_id)||(op&&op.id)):null;
  if(uid) loadActivity([uid]);
  var pic=grp?chatAv(o||{is_group:true},name,36):avDot(op||{display_name:name,avatar_url:o?AVA[o.other_id]:null},36,uid);
  var handle=op?op.handle:(o&&o.other_handle);
  var all=c.msgs.concat(c.pend||[]), byId={};
  all.forEach(function(m){ byId[m.id]=m; }); for(var xk in c.extra) if(!byId[xk]) byId[xk]=c.extra[xk];
  /* „Gesehen“ unter meiner letzten Nachricht, wenn sie die neueste ist */
  var lastReal=c.msgs[c.msgs.length-1], seenTxt='';
  if(lastReal&&lastReal.sender===S.user.id&&!(c.pend||[]).length&&others.length){
    var at=new Date(lastReal.created_at);
    var seenBy=others.filter(function(m){ var s=V36?m.seen_at:m.last_read_at; return s&&new Date(s)>=at; }).length;
    seenTxt=seenBy?(grp?t('seen_n',{n:seenBy}):t('seen')):t('m_sent');
  }
  /* Blöcke: gleiche Person, weniger als 5 Minuten Abstand. Trenner pro Tag, Uhrzeit nach mehr als 1 Stunde Pause. */
  var html='', lastDay='';
  all.forEach(function(m,i){
    var pv=all[i-1], nx=all[i+1], tt=new Date(m.created_at).getTime(), day=berlinParts(new Date(m.created_at)).date;
    var daySep=day!==lastDay; lastDay=day;
    var gapSep=!daySep&&pv&&tt-new Date(pv.created_at).getTime()>60*60000;
    var first=daySep||gapSep||!pv||pv.sender!==m.sender||tt-new Date(pv.created_at).getTime()>5*60000;
    var nt=nx?new Date(nx.created_at).getTime():0;
    var lastG=!nx||berlinParts(new Date(nx.created_at)).date!==day||nt-tt>5*60000||nx.sender!==m.sender;
    if(daySep) html+='<div class="tsep" role="separator"><span>'+esc(dayLabel(day))+'</span></div>';
    else if(gapSep) html+='<div class="tsep small"><span>'+esc(berlinParts(new Date(m.created_at)).time)+'</span></div>';
    html+=msgRowHTML(m,{first:first,lastG:lastG,grp:grp,byId:byId,seenTxt:m===lastReal?seenTxt:''},c);
  });
  var typ=typingNames(cid);
  html+='<div id="typing" class="mrow gf typing"'+(typ.length?'':' hidden')+' aria-hidden="true"><span class="mav"></span><div class="tdots"><i></i><i></i><i></i></div></div><p class="sr" id="typing-sr" aria-live="polite"></p>';
  /* Anfang des Chats wie bei Instagram: Bild, Name, Profil-Knopf, Gemeinsamkeiten, Sicherheit */
  var common=(!grp&&uid)?commonEvents(uid):[];
  var intro='<div class="chintro">'+(grp?chatAv(o||{is_group:true},name,72):avDot(op||{display_name:name,avatar_url:o?AVA[o.other_id]:null},72,uid))+
    '<strong>'+esc(name)+(o&&o.other_verified?VB:'')+'</strong>'+
    '<p>'+(grp?t('members_n',{n:mem.length||(o&&o.members)||1}):(handle?'@'+esc(handle):''))+'</p>'+
    (handle&&!grp?'<a class="btn small" href="#u-'+esc(handle)+'">'+t('chat_profile')+'</a>':'')+
    (grp&&o&&o.event_id?'<a class="btn small" href="#event-'+o.event_id+'">'+t('open')+'</a>':'')+
    (common.length?'<p class="common">'+t('common_t')+' '+common.slice(0,3).map(function(e){ return '<a class="link" href="#event-'+e.id+'">'+esc(e.title)+'</a>'; }).join(', ')+'</p>':'')+
    '<p class="chsafe">'+t('chat_safety')+'</p></div>';
  var ices=(common.length?[t('ice_ev',{e:common[0].title})]:[]).concat([t('ice_1'),t('ice_2'),t('ice_3'),t('ice_4')]).slice(0,4);
  var iceBox=c.msgs.length<2?'<div class="ice"><p class="kicker">'+t('ice_t')+'</p><div class="chips">'+ices.map(function(x){ return '<button type="button" class="chip" data-act="ice" data-t="'+esc(x)+'">'+esc(x)+'</button>'; }).join('')+'</div></div>':'';
  var row=chatRow(cid), bar;
  if(row&&row.is_request){
    bar='<div class="reqbar" role="region" aria-label="'+esc(t('m_req'))+'"><p><b>'+esc(t('m_req_banner',{n:name}))+'</b><br>'+t('m_req_hint')+'</p><div class="row">'+
      '<button type="button" class="btn primary" data-act="c-accept" data-id="'+cid+'">'+t('m_accept')+'</button><button type="button" class="btn" data-act="c-delete" data-id="'+cid+'">'+t('m_decline')+'</button>'+
      '<button type="button" class="btn" data-act="blockq" data-id="'+esc(row.other_id)+'" data-name="'+esc(name)+'">'+t('block')+'</button></div></div>';
  } else if(S.rec&&S.rec.cid===cid){
    var wv=''; for(var wi2=0;wi2<34;wi2++) wv+='<i style="--d:'+((wi2*137)%900)+'ms"></i>';
    bar='<div class="recbar" role="group" aria-label="'+esc(t('m_rec_on'))+'"><button type="button" class="recx" data-act="c-reccancel" aria-label="'+esc(t('m_rec_del'))+'">'+IC.trash+'</button>'+
      '<span class="recwave" aria-hidden="true">'+wv+'</span><span id="rec-t" class="rect">'+fmtDur((Date.now()-S.rec.t0)/1000)+'</span>'+
      '<button type="button" class="recsend" data-act="c-recsend" aria-label="'+esc(t('send'))+'">'+IC.up+'</button></div>';
  } else {
    var editing=S.edit&&S.edit.cid===cid, val=editing?S.edit.text:((S.draft&&S.draft[cid])||'');
    bar=ctxBar(cid,byId)+(S.tray||S.reply||editing?'':iceBox)+trayHTML()+
      '<form class="sendbar" data-form="msg" data-id="'+cid+'">'+
      (V36&&!editing?'<button type="button" class="camb" data-act="c-cam" aria-label="'+esc(t('m_cam'))+'" title="'+esc(t('m_cam'))+'">'+IC.cam+'</button><input id="c-cfile" type="file" accept="image/*" capture="environment" hidden>':'')+
      '<label class="sr" for="msg-b">'+t('chat_ph')+'</label><input id="msg-b" name="body" maxlength="2000" autocomplete="off" enterkeyhint="send" placeholder="'+esc(t(editing?'m_editing':'chat_ph'))+'" value="'+esc(val)+'" required>'+
      (V36&&!editing&&canRecord()?'<button type="button" class="ibtn eb" data-act="c-rec" aria-label="'+esc(t('m_voice_rec'))+'" title="'+esc(t('m_voice_rec'))+'">'+IC.mic+'</button>':'')+
      (V36&&!editing?'<button type="button" class="ibtn eb" data-act="c-pick" aria-label="'+esc(t('m_img_send'))+'" title="'+esc(t('m_img_send'))+'">'+IC.img+'</button><input id="c-file" type="file" accept="image/*" hidden>':'')+
      (!editing?'<button type="button" class="ibtn eb stkb" data-act="tray" data-t="'+(S.tray?'':'stk')+'" aria-label="'+esc(t('tray_open'))+'" title="'+esc(t('tray_open'))+'" aria-expanded="'+!!S.tray+'">'+IC.stk+'</button>':'')+
      '<button class="sbtn" type="submit">'+t(editing?'save':'send')+'</button>'+(editing||V36?'':'<button class="hbtn eb" type="button" data-act="sendheart" data-id="'+cid+'" aria-label="'+esc(t('send_heart'))+'">❤️</button>')+'</form>';
  }
  return '<div class="chatwrap ig"><header class="chathead"><a class="cback" href="'+esc(S.backH||'#connect')+'" aria-label="'+esc(t('back'))+'">'+IC.back+'</a>'+
    '<a class="chwho" href="#chatinfo-'+cid+'">'+pic+'<span><strong>'+esc(name)+(o&&o.other_verified?VB:'')+'</strong><small id="chstat">'+esc(chStatusText(cid)||(handle?'@'+handle:''))+'</small></span></a>'+
    '<a class="ibtn" href="#chatinfo-'+cid+'" aria-label="'+esc(t('m_info'))+'" title="'+esc(t('m_info'))+'">'+IC.info+'</a></header>'+
    '<div class="msgs" id="msgs">'+intro+html+'</div><div class="sendwrap">'+bar+'</div>'+mmenuHTML(cid,c)+lightboxHTML()+'</div>';
}
function ctxBar(cid,byId){
  if(S.edit&&S.edit.cid===cid) return '<div class="ctxbar"><span class="ctxi">'+IC.pen+'</span><span class="grow"><b>'+t('m_editing')+'</b></span><button type="button" data-act="c-ctxx" aria-label="'+esc(t('m_cancel'))+'">✕</button></div>';
  if(S.reply&&S.reply.cid===cid){ var q=byId[S.reply.id]; if(!q) return '';
    var who=q.sender===S.user.id?t('m_you_self'):((q.profiles&&(q.profiles.display_name||('@'+q.profiles.handle)))||'');
    return '<div class="ctxbar"><span class="ctxi">'+IC.reply+'</span><span class="grow"><b>'+esc(t('m_reply_to',{n:who}))+'</b><small>'+esc(snippet(q))+'</small></span><button type="button" data-act="c-ctxx" aria-label="'+esc(t('m_cancel'))+'">✕</button></div>'; }
  return '';
}
function mmenuHTML(cid,c){
  if(S.mreport){ var rm=findMsg(c,S.mreport); if(!rm) return '';
    return '<div class="msheet-bg" data-act="c-sclose"></div><div class="msheet" role="dialog" aria-modal="true" aria-label="'+esc(t('m_report'))+'"><p class="msheet-t">'+esc(t('m_report'))+': „'+esc(snippet(rm).slice(0,60))+'“</p>'+
      reportForm('message',rm.id,rm.sender,snippet(rm)).replace('<details class="more">','<details class="more" open>')+'<button type="button" class="msheet-x" data-act="c-sclose">'+t('m_cancel')+'</button></div>'; }
  if(!S.mmenu) return ''; var m=findMsg(c,S.mmenu); if(!m||m.tmp) return '';
  var me=m.sender===S.user.id, k=m.kind==='image'?'img':m.kind==='voice'?'voice':msgKind(m.body).k, plain=k==='text'||k==='emoji';
  var canEdit=V36&&me&&plain&&!m.deleted_at&&Date.now()-new Date(m.created_at).getTime()<15*60000, row=chatRow(cid);
  var items=[];
  if(V36&&!(row&&row.is_request)) items.push(['c-reply',IC.reply,t('m_reply'),'',m.id]);
  if(plain) items.push(['c-copy','⧉',t('m_copy'),'',m.id]);
  if(V36) items.push(['c-fwd','↪',t('m_fwd'),'',m.id]);
  if(canEdit) items.push(['c-edit',IC.pen,t('m_edit'),'',m.id]);
  if(me&&V36) items.push(['c-unsend','⌫',t('m_unsend'),'danger',m.id]);
  if(!me) items.push(['c-report','⚑',t('m_report'),'danger',m.id]);
  var emo='<div class="msheet-emo">'+REACTS.map(function(e){ return '<button type="button" data-act="react" data-id="'+m.id+'" data-e="'+e+'" aria-label="'+esc(t('react_with',{e:e}))+'">'+e+'</button>'; }).join('')+'</div>';
  return sheetHTML2(t('m_msg_opts'),'<p class="msheet-t">'+esc(chatSep(m.created_at))+'</p>'+emo,items);
}
function lightboxHTML(){ if(!S.lb) return '';
  return '<div class="lbox" role="dialog" aria-modal="true" aria-label="'+esc(t('m_img'))+'" data-act="c-lbx"><img src="'+esc(S.lb)+'" alt="'+esc(t('m_img'))+'"><button type="button" class="lbx" data-act="c-lbx" aria-label="'+esc(t('close'))+'">✕</button></div>'; }
function focusSheet(){ setTimeout(function(){ var b=document.querySelector('.msheet button,.msheet select,.lbx'); if(b) b.focus(); },0); }
function openMsgMenu(mid){ if(!chatCid()) return; S.mmenu=mid; S.mreport=null; keepRender(); focusSheet(); }
function openRowMenu(cid){ if(!V36) return; S.rowMenu=cid; render(false); focusSheet(); }
function setReply(mid){ var cid=chatCid(), c=cache.chat[cid], m=findMsg(c,mid); if(!m||m.tmp||m.deleted_at||!V36) return;
  var row=chatRow(cid); if(row&&row.is_request) return;
  S.reply={cid:cid,id:m.id}; S.edit=null; S.mmenu=null; S.tray=null; keepRender(); var i=document.getElementById('msg-b'); if(i) i.focus(); }
function jumpTo(mid){ S.jump=mid; var el=document.querySelector('[data-row="'+mid+'"]');
  if(el){ el.scrollIntoView({block:'center',behavior:'smooth'}); el.classList.add('hl'); }
  setTimeout(function(){ S.jump=null; var e2=document.querySelector('.mrow.hl'); if(e2) e2.classList.remove('hl'); },2200); }
/* Senden: sofort anzeigen (wie bei Instagram), die echte Zeile ersetzt sie nach dem Nachladen */
function sendMsg(cid,body,inp,extra){
  var c=cache.chat[cid]; if(S.draft) delete S.draft[cid];
  var row=Object.assign({conversation_id:cid,sender:S.user.id,body:String(body).slice(0,2000)},extra||{});
  if(V36&&S.reply&&S.reply.cid===cid&&!row.reply_to) row.reply_to=S.reply.id;
  S.reply=null; sendTyping(true);
  var tmp=Object.assign({id:'tmp'+Date.now()+Math.random().toString(36).slice(2,6),tmp:true,created_at:new Date().toISOString(),profiles:null},row);
  if(c&&typeof c==='object'){ (c.pend=c.pend||[]).push(tmp); c.sig=''; render(false); chatToEnd(); }
  return data(sb.from('messages').insert(row)).then(function(){ tmp.done=true; buzz(); return loadChat(cid,true); })
    .then(function(){ var i2=document.getElementById('msg-b'); if(i2&&inp) i2.focus(); chatToEnd(); })
    .catch(function(err){ if(c&&typeof c==='object'){ c.pend=(c.pend||[]).filter(function(m){ return m!==tmp; }); c.sig=''; render(false); var i3=document.getElementById('msg-b'); if(i3&&inp) i3.value=body; }
      toast(/rate_limited/.test(err&&err.message||'')?t('rate_limited'):t('err_generic')); if(window.console) console.error(err); });
}
function saveEdit(cid,id,body){
  var c=cache.chat[cid], m=findMsg(c,id); S.edit=null;
  if(m){ m.body=body; m.edited_at=new Date().toISOString(); c.sig=''; }
  keepRender();
  sb.rpc('edit_message',{p_id:+id,p_body:body}).then(function(r){ if(r.error) throw r.error; return loadChat(cid,true); }).catch(function(err){ loadChat(cid,true).catch(noop); fail(err); });
}
/* Bilder: im Browser verkleinert und neu als JPEG gespeichert (entfernt dabei Standort-/Kameradaten), dann in chat-media */
function shrinkJpeg(file,max){ return new Promise(function(res,rej){
  var url=URL.createObjectURL(file), img=new Image();
  img.onload=function(){ var w=img.naturalWidth, h=img.naturalHeight, s=Math.min(1,max/Math.max(w,h)); w=Math.max(1,Math.round(w*s)); h=Math.max(1,Math.round(h*s));
    var cv=document.createElement('canvas'); cv.width=w; cv.height=h; cv.getContext('2d').drawImage(img,0,0,w,h); URL.revokeObjectURL(url);
    cv.toBlob(function(b){ b?res({blob:b,w:w,h:h}):rej(new Error('blob')); },'image/jpeg',0.82); };
  img.onerror=function(){ URL.revokeObjectURL(url); rej(new Error('img')); }; img.src=url; }); }
function mediaPath(cid,ext){ return cid+'/'+S.user.id+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'.'+ext; }
function sendMedia(cid,blob,kind,meta,ext,type){
  var c=cache.chat[cid], path=mediaPath(cid,ext), local=URL.createObjectURL(blob);
  var replyTo=S.reply&&S.reply.cid===cid?S.reply.id:null; S.reply=null;
  var body=kind==='image'?'📷':'🎤';
  var tmp={id:'tmp'+Date.now(),tmp:true,sender:S.user.id,kind:kind,body:body,media_meta:meta,local:local,reply_to:replyTo,created_at:new Date().toISOString(),profiles:null};
  if(c&&typeof c==='object'){ (c.pend=c.pend||[]).push(tmp); c.sig=''; render(false); chatToEnd(); }
  return sb.storage.from('chat-media').upload(path,blob,{contentType:type,cacheControl:'3600',upsert:false}).then(function(r){ if(r.error) throw r.error;
      MEDIA[path]={url:local,exp:Date.now()+3300e3};
      return data(sb.from('messages').insert({conversation_id:cid,sender:S.user.id,body:body,kind:kind,media_path:path,media_meta:meta,reply_to:replyTo})); })
    .then(function(){ tmp.done=true; buzz(); return loadChat(cid,true); }).then(function(){ chatToEnd(); })
    .catch(function(err){ if(c&&typeof c==='object'){ c.pend=(c.pend||[]).filter(function(m){ return m!==tmp; }); c.sig=''; render(false); }
      toast(kind==='image'?t('m_img_err'):t('err_generic')); if(window.console) console.error(err); });
}
function sendImage(cid,file){
  if(!file||!/^image\//.test(file.type||'')){ toast(t('m_img_err')); return; }
  shrinkJpeg(file,1600).then(function(r){ sendMedia(cid,r.blob,'image',{w:r.w,h:r.h},'jpg','image/jpeg'); }).catch(function(){ toast(t('m_img_err')); });
}
/* Sprachnachrichten (MediaRecorder): höchstens 2 Minuten */
var RECT=null;
function canRecord(){ return !!(window.MediaRecorder&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia); }
function recMime(){ var l=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus']; for(var i=0;i<l.length;i++){ try{ if(MediaRecorder.isTypeSupported(l[i])) return l[i]; }catch(e){} } return ''; }
function startRec(cid){
  if(S.rec) return;
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
    var mt=recMime(), mr, chunks=[];
    try{ mr=mt?new MediaRecorder(stream,{mimeType:mt}):new MediaRecorder(stream); }catch(e){ stream.getTracks().forEach(function(x){ x.stop(); }); toast(t('m_voice_no')); return; }
    S.rec={cid:cid,mr:mr,t0:Date.now(),send:false};
    mr.ondataavailable=function(e){ if(e.data&&e.data.size) chunks.push(e.data); };
    mr.onstop=function(){ stream.getTracks().forEach(function(x){ x.stop(); }); clearInterval(RECT); var r=S.rec; S.rec=null;
      if(chatCid()===cid) keepRender();
      if(r&&r.send&&chunks.length){ var type=String(mr.mimeType||mt||'audio/webm').split(';')[0], ext=type==='audio/mp4'?'m4a':type==='audio/ogg'?'ogg':'webm';
        sendMedia(cid,new Blob(chunks,{type:type}),'voice',{dur:Math.round((Date.now()-r.t0)/1000)},ext,type); } };
    mr.start(250);
    RECT=setInterval(function(){ if(!S.rec) return; var el=document.getElementById('rec-t'); if(el) el.textContent=fmtDur((Date.now()-S.rec.t0)/1000); if(Date.now()-S.rec.t0>120000) stopRec(true); },250);
    keepRender(); var b=document.querySelector('[data-act="c-recsend"]'); if(b) b.focus();
  }).catch(function(){ toast(t('m_voice_no')); });
}
function stopRec(send){ if(!S.rec) return; S.rec.send=!!send&&Date.now()-S.rec.t0>700; try{ S.rec.mr.stop(); }catch(e){ S.rec=null; } }
/* Pro Person und Chat: anpinnen, stumm, archivieren, löschen, annehmen (eigene Zeile in conversation_members) */
function setMine(cid,patch,msg){
  var x=chatRow(cid);
  if(x){ if('pinned_at' in patch) x.pinned_at=patch.pinned_at; if('muted_until' in patch) x.muted=!!patch.muted_until; if('archived_at' in patch) x.archived_at=patch.archived_at;
    if('accepted_at' in patch) x.is_request=false; if('last_read_at' in patch) x.unread=0; }
  var c=cache.chat[cid]; if(c&&typeof c==='object'&&c.mine){ for(var k in patch) c.mine[k]=patch[k]; }
  S.rowMenu=null; sortChats(); S.unread=badgeCount(); updateTabDot(); updateBell(); render(false);
  return data(sb.from('conversation_members').update(patch).eq('conversation_id',cid).eq('profile_id',S.user.id))
    .then(function(){ if(msg) toast(msg); refreshUnread(); }).catch(function(err){ refreshUnread(); fail(err); });
}
function deleteChat(cid){
  if(!window.confirm(t('m_delete_q'))) return;
  var now=new Date().toISOString();
  if(Array.isArray(cache.chats)) cache.chats=cache.chats.filter(function(x){ return x.conversation_id!==cid; });
  delete cache.chat[cid];
  if(/^#chat(info)?-/.test(location.hash)) location.hash='#connect';
  setMine(cid,{cleared_at:now,last_read_at:now,archived_at:null,pinned_at:null},t('m_deleted'));
}
/* Infos zum Chat (Tipp auf den Kopf): Stumm/Anpinnen, Gruppe, geteilte Fotos, Suche im Chat, Archiv/Löschen/Blockieren/Melden */
function viewChatInfo(cid){
  if(!S.user){ setTimeout(function(){ needLogin(); },0); return loadingBox(); }
  if(V36!==null&&cache.chats===null) loadChats();
  var c=cache.chat[cid]; if(!c){ loadChat(cid).catch(function(err){ cache.chat[cid]='error'; fail(err); }); c='loading'; }
  var back='<a class="back" href="#chat-'+cid+'">← '+t('back')+'</a>';
  if(c==='loading') return back+loadingBox();
  if(c==='error') return back+errBox();
  var o=chatRow(cid)||c.other, mem=c.mem||[], others=mem.filter(function(m){ return m.profile_id!==S.user.id; });
  var grp=!!(o&&o.is_group)||(!o&&others.length>1), own=grp&&o&&!o.event_id;
  var op=!grp&&others[0]&&others[0].profiles?others[0].profiles:null, uid=!grp?((o&&o.other_id)||(op&&op.id)):null;
  var name=o?chatName(o):(op?(op.display_name||('@'+op.handle)):'Chat'), handle=op?op.handle:(o&&o.other_handle);
  var mine=c.mine||{}, muted=!!(mine.muted_until&&new Date(mine.muted_until)>new Date()), pinned=!!mine.pinned_at;
  var head='<div class="chintro">'+(grp?chatAv(o||{is_group:true},name,84):avDot(op||{display_name:name,avatar_url:o?AVA[o.other_id]:null},84,uid))+
    '<strong>'+esc(name)+(o&&o.other_verified?VB:'')+'</strong><p>'+esc(chStatusText(cid)||(handle?'@'+handle:''))+'</p><div class="row" style="justify-content:center">'+
    (handle&&!grp?'<a class="btn small" href="#u-'+esc(handle)+'">'+t('chat_profile')+'</a>':'')+(o&&o.event_id?'<a class="btn small" href="#event-'+o.event_id+'">'+t('open')+'</a>':'')+'</div></div>';
  var sw=V36?'<div class="sec"><h2>'+t('settings')+'</h2>'+
    '<label class="swrow"><div class="grow"><strong>'+t('m_mute')+'</strong><p>'+t('m_mute_sub')+'</p></div><input type="checkbox" role="switch" data-act="c-swmute" data-id="'+cid+'"'+(muted?' checked':'')+'></label>'+
    '<label class="swrow"><div class="grow"><strong>'+t('m_pin')+'</strong><p>'+t('m_pin_sub')+'</p></div><input type="checkbox" role="switch" data-act="c-swpin" data-id="'+cid+'"'+(pinned?' checked':'')+'></label></div>':'';
  var memList=grp&&mem.length?'<div class="sec"><h2>'+t('grp_members')+' ('+mem.length+')</h2>'+(own?'<div class="row" style="margin-bottom:8px"><a class="btn small primary" href="#addgrp-'+cid+'">+ '+t('grp_add')+'</a><button type="button" class="btn small" data-act="grprename" data-id="'+cid+'">'+t('grp_rename')+'</button></div>':'')+
    '<div class="people">'+mem.map(function(m){ var p=m.profiles||{}; return p.handle?personRow(Object.assign({id:m.profile_id},p),(isOnline(m.profile_id)?'<span class="ontxt">'+t('m_online')+'</span> · ':'')+'@'+esc(p.handle),m.profile_id!==S.user.id):''; }).join('')+'</div></div>':'';
  if(grp) loadActivity(others.map(function(m){ return m.profile_id; }));
  var imgs=c.msgs.filter(function(m){ return m.kind==='image'&&m.media_path&&!m.deleted_at; }).slice(-24).reverse();
  var media=imgs.length?'<div class="sec"><h2>'+t('m_media')+'</h2><div class="mgrid">'+imgs.map(function(m){ var u=mediaUrl(m.media_path);
    return '<button type="button" data-act="c-img" data-id="'+m.id+'" aria-label="'+esc(t('m_img_open'))+'">'+(u?'<img src="'+esc(u)+'" alt="" loading="lazy">':'')+'</button>'; }).join('')+'</div></div>':'';
  var find='<div class="sec"><h2>'+t('m_find')+'</h2><div class="field"><label class="sr" for="ci-q">'+t('m_find')+'</label><input id="ci-q" type="search" autocomplete="off" placeholder="'+esc(t('m_search'))+'" value="'+esc(S.ciQ||'')+'"></div><div id="ci-res" aria-live="polite">'+chatFindHTML(cid)+'</div></div>';
  var acts='<div class="sec"><h2>'+t('m_more')+'</h2><div class="row">'+
    (V36?'<button type="button" class="btn small" data-act="'+(mine.archived_at?'c-unarch':'c-arch')+'" data-id="'+cid+'">'+t(mine.archived_at?'m_unarchive':'m_archive')+'</button><button type="button" class="btn small" data-act="c-delete" data-id="'+cid+'">'+t('m_delete')+'</button>':'')+
    (grp?'<button type="button" class="btn small" data-act="leavegrp" data-id="'+cid+'">'+t('leave_group')+'</button>':'')+
    (!grp&&uid?'<button type="button" class="btn small" data-act="blockq" data-id="'+esc(uid)+'" data-name="'+esc(name)+'">'+t('block')+'</button>':'')+'</div>'+
    (grp?reportForm('group',cid):(uid?reportForm('profile',uid):''))+'<p class="sub">'+t(grp?'safety_note':'chat_safety')+'</p></div>';
  return back+head+sw+memList+media+find+acts+lightboxHTML();
}
function chatFindHTML(cid){
  var q=(S.ciQ||'').trim(), c=cache.chat[cid]; if(q.length<2||!c||typeof c!=='object') return '';
  var ql=normQ(q), hits=c.msgs.filter(function(m){ return !m.deleted_at&&(m.kind||'text')==='text'&&msgKind(m.body).k==='text'&&normQ(m.body).indexOf(ql)>=0; }).slice(-30).reverse();
  if(!hits.length) return '<p class="sub">'+t('m_find_none')+'</p>';
  return '<div class="chatl">'+hits.map(function(m){ var p=m.profiles||{}, who=m.sender===S.user.id?t('you_'):(p.display_name||('@'+(p.handle||'')));
    return '<a class="crow msr" href="#chat-'+cid+'" data-act="c-jumpto" data-id="'+m.id+'"><div class="grow"><strong>'+esc(who)+'</strong><p><span class="cl">'+hlText(m.body,q)+'</span><span class="ct"> · '+esc(ago(m.created_at))+'</span></p></div></a>'; }).join('')+'</div>';
}
/* Weiterleiten: Text, Event-Karten, Sticker, Bilder und Sprachnachrichten (Datei wird in den Ziel-Chat kopiert) */
function viewForward(){
  if(!S.user){ setTimeout(function(){ needLogin(); },0); return loadingBox(); }
  var f=S.fwd, src=f&&findMsg(cache.chat[f.cid],f.mid);
  if(!src) return '<a class="back" href="#connect">← '+t('chats')+'</a>'+emptyBox(t('m_quote_gone'));
  var c=cache.chats; if(c===null){ loadChats(); c='loading'; }
  var list=c==='loading'?loadingBox():'<div class="chatl">'+c.filter(function(x){ return !x.is_request; }).map(function(x){ var nm=chatName(x), done=f.done&&f.done[x.conversation_id];
    return '<div class="crow"><span class="cmain">'+chatAv(x,nm,44)+'<div class="grow"><strong>'+esc(nm)+'</strong></div></span><button type="button" class="btn small '+(done?'on':'primary')+'" data-act="c-fwdto" data-id="'+x.conversation_id+'"'+(done?' disabled':'')+'>'+(done?'✓ '+t('m_sent'):t('send'))+'</button></div>'; }).join('')+'</div>';
  return '<a class="back" href="#chat-'+f.cid+'">← '+t('back')+'</a><h1>'+t('m_fwd_t')+'</h1><div class="mquote static"><span>'+esc(snippet(src))+'</span></div><div class="sec">'+list+'</div>';
}
function forwardTo(target,btn){
  var f=S.fwd, src=f&&findMsg(cache.chat[f.cid],f.mid); if(!src) return;
  if(btn) btn.disabled=true;
  var done=function(){ f.done=f.done||{}; f.done[target]=true; buzz(); delete cache.chat[target]; render(false); };
  var p;
  if((src.kind==='image'||src.kind==='voice')&&src.media_path){
    var ext=(src.media_path.split('.').pop()||'jpg').slice(0,4), to=mediaPath(target,ext);
    p=sb.storage.from('chat-media').copy(src.media_path,to).then(function(r){ if(r.error) throw r.error;
      return data(sb.from('messages').insert({conversation_id:target,sender:S.user.id,body:src.body,kind:src.kind,media_path:to,media_meta:src.media_meta||null,forwarded:true})); });
  } else p=data(sb.from('messages').insert({conversation_id:target,sender:S.user.id,body:src.body,forwarded:true}));
  p.then(done).catch(function(err){ if(btn) btn.disabled=false; rpcErr(err); });
}
function viewChats(){ return viewConnect(); }

/* ---------- Raver suchen, Gruppen anlegen ---------- */
/* Personenzeile mit Profil-Link und optional „Nachricht“-Knopf (Knopf nicht im Link, sonst ungültiges HTML) */
function personRow(p,sub,dm,hi){
  return '<div class="person"><a class="pl" href="#u-'+esc(p.handle)+'">'+av(p)+'<div class="grow"><strong>'+esc(p.display_name||('@'+p.handle))+(p.verified?VB:'')+'</strong><p>'+(sub||'@'+esc(p.handle))+'</p></div></a>'+
    (dm&&S.user&&p.id&&p.id!==S.user.id?(function(){ var fo=!!followsP(p.id);
      return '<button type="button" class="btn small '+(fo?'on':'primary')+'" data-act="follow" data-id="'+esc(p.id)+'" data-h="'+esc(p.handle)+'" data-n="'+esc(p.display_name||p.handle)+'" aria-pressed="'+fo+'">'+(fo?'✓ '+t('following'):'+ '+t('follow'))+'</button>'+
        '<button type="button" class="btn small" data-act="dm" data-id="'+esc(p.id)+'"'+(hi?' data-t="'+esc(hi)+'"':'')+'>'+(hi?t('msg_hi'):t('msg_btn'))+'</button>'; })():'')+'</div>';
}
var PEOPLEQ={}, PQT=null;
function cleanQ(q){ return String(q||'').trim().replace(/^@/,'').replace(/[%_,()*\\:."'`]/g,'').slice(0,40); }
function searchPeople(q,cb){
  var s=cleanQ(q); if(s.length<2){ cb(null); return; }
  if(PEOPLEQ[s]){ cb(PEOPLEQ[s]); return; }
  data(sb.from('profiles').select('id,handle,display_name,avatar_url,verified,city').or('handle.ilike.%'+s+'%,display_name.ilike.%'+s+'%').neq('id',S.user.id).order('verified',{ascending:false}).limit(20))
    .then(function(r){ PEOPLEQ[s]=r; cb(r); }).catch(function(err){ if(window.console) console.error(err); cb('error'); });
}
function peopleResHTML(list,mode){
  if(list===null) return '<p class="sub" style="font-size:0.8125rem">'+t('rv_min')+'</p>';
  if(list==='error') return errBox();
  if(!list.length) return emptyBox(t('rv_none'));
  return '<div class="people">'+list.map(function(p){
    if(mode==='pick'){ var on=S.pick&&S.pick.ids.indexOf(p.id)>=0;
      return '<button type="button" class="person pickp'+(on?' on':'')+'" data-act="pick" data-id="'+esc(p.id)+'" data-n="'+esc(p.display_name||p.handle)+'" aria-pressed="'+on+'">'+av(p)+'<div class="grow"><strong>'+esc(p.display_name||('@'+p.handle))+(p.verified?VB:'')+'</strong><p>@'+esc(p.handle)+'</p></div><span class="tick" aria-hidden="true">'+(on?'✓':'+')+'</span></button>'; }
    return personRow(p,'@'+esc(p.handle)+(p.city?' · '+esc(p.city):''),true); }).join('')+'</div>';
}
function runPeopleSearch(inp){
  var mode=inp.getAttribute('data-mode'), out=document.getElementById(inp.getAttribute('aria-controls')); if(!out) return;
  S[mode==='pick'?'pkQ':'rvQ']=inp.value;
  clearTimeout(PQT); PQT=setTimeout(function(){ searchPeople(inp.value,function(r){ if(document.getElementById(out.id)) out.innerHTML=peopleResHTML(r,mode); }); },250);
}
function peopleSearchBox(id,mode,val){
  var s=cleanQ(val), res=s.length<2?null:(PEOPLEQ[s]||null);
  if(s.length>=2&&!PEOPLEQ[s]) setTimeout(function(){ var i=document.getElementById(id); if(i) runPeopleSearch(i); },0);
  return '<div class="field"><label for="'+id+'">'+t('rv_t')+'</label><input id="'+id+'" type="search" data-mode="'+mode+'" aria-controls="'+id+'-res" autocomplete="off" placeholder="'+esc(t('rv_ph'))+'" value="'+esc(val||'')+'"></div>'+
    '<div id="'+id+'-res" aria-live="polite">'+(s.length<2?'':(res?peopleResHTML(res,mode):loadingBox()))+'</div>';
}
/* Auswahl für Gruppe: Suche + Leute, denen ich folge */
function pickerHTML(){
  S.pick=S.pick||{ids:[],names:{}};
  var sel=S.pick.ids.length?'<div class="chips" aria-label="'+esc(t('grp_sel'))+'">'+S.pick.ids.map(function(id){ var n=S.pick.names[id]||'?'; return '<button type="button" class="chip on" data-act="pick" data-id="'+esc(id)+'" data-n="'+esc(n)+'" aria-label="'+esc(t('remove_x',{n:n}))+'">'+esc(n)+' ✕</button>'; }).join('')+'</div>':'';
  var fol=(S.follow||[]).filter(function(p){ return p.id&&p.handle; });
  return '<div class="sec"><h2>'+t('grp_pick')+'</h2>'+sel+peopleSearchBox('pk-q','pick',S.pkQ||'')+
    (fol.length?'<p class="kicker" style="margin-top:16px">'+t('grp_fol')+'</p>'+peopleResHTML(fol,'pick'):'')+'</div>';
}
function viewNewGroup(){
  if(!S.user){ setTimeout(function(){ needLogin(); },0); return loadingBox(); }
  return ''+backLink()+'<h1>'+t('grp_new')+'</h1>'+
    '<div class="field"><label for="grp-name">'+t('grp_name')+'</label><input id="grp-name" type="text" maxlength="60" value="'+esc(S.grpName||'')+'"></div>'+
    pickerHTML()+'<div id="grp-err" class="sub" style="color:var(--accent)" role="alert"></div>'+
    '<div class="row"><button type="button" class="btn primary" data-act="grpcreate">'+t('grp_create')+(S.pick&&S.pick.ids.length?' ('+(S.pick.ids.length+1)+')':'')+'</button></div>';
}
function viewAddGroup(cid){
  if(!S.user){ setTimeout(function(){ needLogin(); },0); return loadingBox(); }
  return '<a class="back" href="#chat-'+cid+'">← '+t('back')+'</a><h1>'+t('grp_add')+'</h1>'+pickerHTML()+
    '<div class="row"><button type="button" class="btn primary" data-act="grpadd" data-id="'+cid+'"'+(S.pick&&S.pick.ids.length?'':' disabled')+'>'+t('grp_add')+(S.pick&&S.pick.ids.length?' ('+S.pick.ids.length+')':'')+'</button></div>';
}
function rpcErr(err){ var m=(err&&err.message)||''; toast(/rate_limited/.test(m)?t('rate_limited'):/dm_closed/.test(m)?t('dm_closed'):t('err_generic')); if(window.console) console.error(err); }

function viewSendEv(id){
  if(!S.user){ setTimeout(function(){ needLogin(); },0); return loadingBox(); }
  var e=evt(id); if(!e) return emptyBox(t('event_gone'));
  var c=cache.chats; if(c===null){ loadChats(); c='loading'; }
  var list=c==='loading'?loadingBox():(c.length?'<div class="people">'+c.map(function(x){ var nm=chatName(x);
    return '<button type="button" class="person" style="width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--line)" data-act="sendto" data-id="'+x.conversation_id+'" data-ev="'+id+'">'+chatAv(x,nm)+'<div class="grow"><strong>'+esc(nm)+'</strong></div></button>'; }).join('')+'</div>':emptyBox(t('chats_none')));
  return '<a class="back" href="#event-'+id+'">← '+esc(e.title)+'</a><h1>'+t('send_to_chat')+'</h1><div class="sec">'+list+'</div>';
}
/* ---------- Invite friends + QR ---------- */
function inviteLink(){ return appBase()+'?ref=i-'+encodeURIComponent((S.me&&S.me.handle)||''); }
var INVITES=null;
function inviteHTML(){
  if(INVITES===null){ INVITES=0; data(sb.rpc('my_invites')).then(function(n){ INVITES=+n||0; if(location.hash==='#me') render(false); }).catch(function(){}); }
  return '<div class="sec invite"><h2>'+t('invite_t')+'</h2><p class="sub">'+t('invite_sub')+'</p>'+(INVITES?'<p class="kicker">'+t('invite_n',{n:INVITES})+'</p>':'')+
    '<div class="row"><button type="button" class="btn primary" data-act="invshare">'+t('invite_t')+'</button><button type="button" class="btn" data-act="invqr">QR</button><button type="button" class="btn" data-act="invcopy">'+t('copy_link')+'</button></div><div id="qrbox" class="qrbox" hidden></div></div>';
}
function showQr(){ var box=document.getElementById('qrbox'); if(!box) return;
  if(!box.hidden){ box.hidden=true; return; }
  function draw(){ var q=window.qrcode(0,'M'); q.addData(inviteLink()); q.make(); box.innerHTML=q.createSvgTag({cellSize:6,margin:3,scalable:true,alt:t('qr_t')})+'<p class="sub">'+t('qr_sub')+'</p>'; box.hidden=false; }
  if(window.qrcode) return draw();
  var sc=document.createElement('script'); sc.src='vendor/qrcode.js'; sc.onload=draw; document.head.appendChild(sc); }

/* ---------- Views: auth ---------- */
/* Login / welcome: big logo first, then it glides up and the options slide in one by one (CSS). */
function hasSession(){ try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(/^sb-.*-auth-token$/.test(k)) return true; } }catch(e){} return false; }
function showWelcomeGate(){ return !S.user&&!hasSession()&&lsGet('rs-welcome')!=='1'&&(location.hash===''||location.hash==='#home'); }
function viewLogin(gate){
  if(S.user){ setTimeout(function(){ location.hash='#me'; },0); return loadingBox(); }
  var login=S.authTab==='login', n=0;
  function wi(html){ n++; return '<div class="wi" style="--i:'+n+'">'+html+'</div>'; }
  return '<div class="welcome'+(gate?' gate':'')+'">'+
    '<div class="wlogo" aria-label="Rave Strngrs"><span>Rave</span><b>Strngrs</b></div>'+
    '<p class="wtag">'+t('tagline')+'</p>'+
    (S.authMsg?wi('<div class="nophone"><div>'+esc(S.authMsg)+'</div></div>'):'')+
    (after()?wi('<p class="sub">'+t('login_why')+'</p>'):'')+
    '<form class="form wform" data-form="'+(login?'login':'signup')+'" novalidate>'+
    (login?'':wi('<label class="sr" for="a-name">'+t('display_name')+'</label><input id="a-name" name="name" type="text" maxlength="60" autocomplete="nickname" required placeholder="'+esc(t('display_name'))+'">'))+
    wi('<label class="sr" for="a-mail">'+t('email')+'</label><input id="a-mail" name="email" type="email" autocomplete="email" required placeholder="'+esc(t('email'))+'">')+
    wi('<label class="sr" for="a-pw">'+t('password')+'</label><input id="a-pw" name="password" type="password" minlength="8" autocomplete="'+(login?'current-password':'new-password')+'" required placeholder="'+esc(t('password'))+'">'+(login?'':'<p class="sub" style="margin:6px 0 0;font-size:0.8125rem">'+t('pw_hint')+'</p>'))+
    (login?'':wi('<label class="row" style="gap:10px"><input type="checkbox" name="age" required style="width:20px;height:20px;accent-color:var(--accent)"> '+t('age_ok')+'</label>'))+
    '<div id="auth-err" class="sub" style="color:var(--accent);margin:0" role="alert">'+esc(S.authErr)+'</div>'+
    wi('<button class="btn primary wbig" type="submit">'+(login?t('login_btn'):t('signup_btn'))+'</button>')+
    '</form>'+
    wi('<button type="button" class="btn wbig2" data-act="authtab" data-id="'+(login?'signup':'login')+'">'+(login?t('new_here'):t('have_account'))+'</button>')+
    wi('<div class="wrow">'+(login?'<button type="button" class="linkbtn" data-act="forgot">'+t('reset_open')+'</button>':'<span></span>')+
      (gate?'<button type="button" class="linkbtn strong" data-act="skipwelcome">'+t('skip')+' →</button>':'')+'</div>')+
    wi('<p class="wlegal">'+t('legal_hint')+'</p>'+legalLinks())+
  '</div>';
}

/* ---------- Views: my profile ---------- */
function viewMe(){
  if(!S.user) return viewLogin();
  var m=S.me;
  if(!m) return loadingBox();
  var soc=SOC.map(function(s){ return '<div class="field"><label for="soc-'+s[0]+'">'+esc(s[1])+'</label><input id="soc-'+s[0]+'" name="soc-'+s[0]+'" type="text" maxlength="200" value="'+esc((m.socials||{})[s[0]]||'')+'" placeholder="@handle"></div>'; }).join('');
  var cityOpts='<option value=""></option>'+CITIES.map(function(c){ return '<option'+(m.city===c.name?' selected':'')+'>'+esc(c.name)+'</option>'; }).join('');
  var verif;
  if(m.verified) verif='<p>'+t('verif_ok')+'</p>';
  else if(S.verif&&S.verif.status==='pending') verif='<p>'+t('verif_pending')+'</p>';
  else verif=(S.verif&&S.verif.status==='rejected'?'<p>'+t('verif_rejected')+'</p>':'')+'<p>'+t('verif_none')+'</p>'+
    '<form class="form" data-form="verify" style="margin-top:8px"><div class="field"><label for="v-name">'+t('verif_name')+'</label><input id="v-name" name="name" type="text" maxlength="80" required></div>'+
    '<div class="field"><label for="v-links">'+t('verif_links')+'</label><textarea id="v-links" name="links" placeholder="'+esc(t('verif_links_ph'))+'"></textarea></div><div><button class="btn" type="submit">'+t('verif_btn')+'</button></div></form>';
  var going=S.going.map(evt).filter(Boolean).sort(function(a,b){ return a.off-b.off; });
  var saved=S.saved.map(evt).filter(Boolean).sort(function(a,b){ return a.off-b.off; });
  if(cache.subs===null){
    cache.subs='loading';
    data(sb.from('events').select('id,title,starts_at,status').eq('created_by',S.user.id).order('created_at',{ascending:false}).limit(20))
      .then(function(r){ cache.subs=r; if(location.hash==='#me-all') render(false); }).catch(function(err){ cache.subs='error'; if(location.hash==='#me-all') render(false); fail(err); });
  }
  var subs=cache.subs==='loading'?loadingBox():cache.subs==='error'?errBox():(cache.subs.length?'<div class="people">'+cache.subs.map(function(s){ var p=berlinParts(new Date(s.starts_at));
    return '<div class="person"><div class="grow"><strong>'+esc(s.title)+'</strong><p>'+esc(p.date)+'</p></div><span class="tag'+(s.status==='pending'?' hot':'')+'">'+(s.status==='pending'?t('pending'):esc(s.status))+'</span></div>'; }).join('')+'</div>':emptyBox(t('none_yet')));
  return '<div class="row" style="justify-content:space-between"><h1>'+t('me_title')+'</h1><div class="row"><a class="btn small" href="#settings">⚙ '+t('settings')+'</a></div></div>'+
    '<div class="hero" style="margin-top:16px"><a href="#settings-profile" class="avlink" aria-label="'+esc(t(m.avatar_url?'av_change':'av_add'))+'">'+av(m,72)+(m.avatar_url?'':'<b class="avplus">+</b>')+'</a>'+'<div><h2 style="font-size:1.875rem">'+esc(m.display_name)+(m.verified?VB:'')+'</h2><p class="sub" style="margin:2px 0 0"><a class="link" href="#u-'+esc(m.handle)+'">@'+esc(m.handle)+'</a>'+(m.city?' · '+esc(m.city):'')+'</p></div></div>'+
    fstatsHTML(m.id)+
    (m.role==='admin'?'<div class="row" style="margin-top:16px"><a class="btn primary" href="#admin">'+t('admin_open')+'</a></div>':'')+
    toRateHTML()+inviteHTML()+
    '<div class="sec"><h2>'+t('my_going')+'</h2>'+(going.length?'<div class="list" style="margin-top:0">'+going.map(eventCard).join('')+'</div>':emptyBox(t('none_yet')))+'</div>'+
    '<div class="sec"><h2>'+t('my_saved')+'</h2>'+(saved.length?'<div class="list" style="margin-top:0">'+saved.map(eventCard).join('')+'</div>':emptyBox(t('none_yet')))+'</div>'+
    '<div class="row" style="margin-top:22px"><a class="btn" href="#settings-profile">✎ '+t('edit_profile')+'</a></div>'+
    '<div class="sec"><h2>'+t('tier_t')+'</h2><div class="card"><p><b style="color:var(--text)">'+esc(tierLine())+'</b></p>'+(S.tier&&S.tier.tier==='raver'&&S.tier.request_status==='pending'?'<p>'+t('pro_pending')+'</p>':'')+'<div class="row">'+(canAddEvents()?'<a class="btn primary" href="#new-event">+ '+t('add_event')+'</a>':'<a class="btn" href="#promoter">'+t('pro_t')+'</a>')+'</div></div></div>'+
    '<div class="sec"><h2>'+t('verif_t')+'</h2><div class="card">'+verif+'</div></div>'+
    '<div class="sec"><h2>'+t('my_subs')+'</h2>'+subs+'</div>'+
    '<div class="row" style="margin-top:28px"><a class="btn" href="#settings">⚙ '+t('settings')+'</a></div>';
}

/* ---------- Settings (DB 022) ---------- */
S.settings={}; var BLOCKS=null;
function setOn(k){ return S.settings[k]!==false; }
function loadSettings(){ if(!S.user) return;
  data(sb.from('user_settings').select('*').eq('profile_id',S.user.id)).then(function(r){ S.settings=r[0]||{}; if(/^#settings/.test(location.hash)) render(false); }).catch(function(){}); }
function swRow(k){ var on=setOn(k);
  return '<label class="swrow"><div class="grow"><strong>'+t('set_'+k)+'</strong><p>'+t('set_'+k+'_sub')+'</p></div><input type="checkbox" role="switch" data-act="setting" data-id="'+k+'"'+(on?' checked':'')+'></label>'; }
function avEditHTML(m){
  return '<div class="avedit">'+av(m,84)+'<div class="grow"><strong>'+t('av_t')+'</strong><p class="sub" style="margin:2px 0 8px">'+t('av_hint')+'</p><div class="row">'+
    '<label class="btn small primary" for="av-file">'+t(m.avatar_url?'av_change':'av_pick')+'</label><input id="av-file" type="file" accept="image/*" class="sr">'+
    (m.avatar_url?'<button type="button" class="btn small" data-act="avdel">'+t('av_del')+'</button>':'')+'</div></div></div>'; }
function squareJpeg(file,size){ return new Promise(function(res,rej){
  var url=URL.createObjectURL(file), img=new Image();
  img.onload=function(){ var s=Math.min(img.naturalWidth,img.naturalHeight), c=document.createElement('canvas'); c.width=c.height=size;
    c.getContext('2d').drawImage(img,(img.naturalWidth-s)/2,(img.naturalHeight-s)/2,s,s,0,0,size,size); URL.revokeObjectURL(url);
    c.toBlob(function(b){ b?res(b):rej(new Error('blob')); },'image/jpeg',0.85); };
  img.onerror=function(){ URL.revokeObjectURL(url); rej(new Error('img')); }; img.src=url; }); }
function setAvatar(url){ return sb.from('profiles').update({avatar_url:url}).eq('id',S.user.id).select().single().then(function(r){ if(r.error) throw r.error; S.me=r.data; cache.profile={}; if(S.user) AVA[S.user.id]=url; render(false); }); }
function uploadAvatar(file){
  if(!file||!S.user) return; if(!/^image\//.test(file.type||'image/')){ toast(t('av_err')); return; }
  var path=S.user.id+'/avatar.jpg'; toast(t('av_busy'));
  squareJpeg(file,512).then(function(blob){ return sb.storage.from('avatars').upload(path,blob,{upsert:true,contentType:'image/jpeg',cacheControl:'3600'}); })
    .then(function(r){ if(r.error) throw r.error; return setAvatar(sb.storage.from('avatars').getPublicUrl(path).data.publicUrl+'?v='+Date.now()); })
    .then(function(){ toast(t('av_ok')); }).catch(function(){ toast(t('av_err')); }); }
function removeAvatar(){ if(!S.user) return;
  sb.storage.from('avatars').remove([S.user.id+'/avatar.jpg']).then(function(){ return setAvatar(null); }).then(function(){ toast(t('av_gone')); }).catch(function(){ toast(t('err_generic')); }); }
function meFormHTML(m){
  var soc=SOC.map(function(s){ return '<div class="field"><label for="soc-'+s[0]+'">'+esc(s[1])+'</label><input id="soc-'+s[0]+'" name="soc-'+s[0]+'" type="text" maxlength="200" value="'+esc((m.socials||{})[s[0]]||'')+'" placeholder="@handle"></div>'; }).join('');
  var cityOpts='<option value=""></option>'+CITIES.map(function(c){ return '<option'+(m.city===c.name?' selected':'')+'>'+esc(c.name)+'</option>'; }).join('');
  return avEditHTML(m)+
    '<form class="form" data-form="me" style="margin-top:0">'+
      '<div class="form2"><div class="field"><label for="me-name">'+t('display_name')+'</label><input id="me-name" name="name" type="text" maxlength="60" value="'+esc(m.display_name)+'" required></div>'+
      '<div class="field"><label for="me-handle">'+t('handle')+'</label><input id="me-handle" name="handle" type="text" maxlength="30" value="'+esc(m.handle)+'" autocapitalize="none" spellcheck="false"></div></div>'+
      '<div class="field"><label for="me-city">'+t('city')+'</label><select id="me-city" name="city">'+cityOpts+'</select></div>'+
      '<div class="field"><label for="me-bio">'+t('bio')+'</label><textarea id="me-bio" name="bio" maxlength="500" placeholder="'+esc(t('bio_ph'))+'">'+esc(m.bio||'')+'</textarea></div>'+
      '<div><b>'+t('soc_hint')+'</b></div><div class="form2">'+soc+'</div>'+
      '<div id="me-err" class="sub" style="color:var(--accent);margin:0" role="alert"></div><div><button class="btn primary" type="submit">'+t('save')+'</button></div></form>';
}
/* Einstellungen wie in gewohnten Apps: Liste mit Suche, je Bereich eine Unterseite (#settings-<bereich>) */
var SETIC={
  profile:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>',
  account:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14"/><path d="M3 7l9 6 9-6"/></svg>',
  privacy:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  notif:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/></svg>',
  data:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
  help:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4M12 17v1"/></svg>',
  blocked:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/></svg>',
  logout:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H4v16h6M15 8l4 4-4 4M19 12H9"/></svg>',
  link:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>'
};
var SET_TITLE={profile:'edit_profile',account:'set_account',privacy:'set_privacy',blocked:'set_blocked',notif:'inbox_t',data:'set_data',help:'set_help'};
var SETQ='', SETMAIL='rave-strangers@mail.de';
function setRow(href,ic,title,sub,extra){
  return '<a class="setrow" href="'+esc(href)+'"'+(extra||'')+'><span class="si">'+(SETIC[ic]||'')+'</span><span class="grow"><strong>'+esc(title)+'</strong>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span><span class="chev" aria-hidden="true">›</span></a>'; }
function setBtn(act,ic,title,sub,cls){
  return '<button type="button" class="setrow'+(cls?' '+cls:'')+'" data-act="'+act+'"><span class="si">'+(SETIC[ic]||'')+'</span><span class="grow"><strong>'+esc(title)+'</strong>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span></button>'; }
function setKeys(){ return {
  privacy:['dm_open','going_visible'].concat(V36===true?['show_activity','read_receipts']:[]),
  notif:['notify_tickets','notify_new','notify_reminder'].concat(V36===true?['notify_messages']:[]) }; }
function onN(keys){ return t('set_on_n',{n:keys.filter(setOn).length,m:keys.length}); }
function setIndex(){ var k=setKeys(), ix=[];
  function add(sec,labels){ labels.forEach(function(l){ ix.push([l,sec]); }); }
  add('profile',[t('edit_profile'),t('av_t'),t('display_name'),t('handle'),t('city'),t('bio')]);
  add('account',[t('set_account'),t('set_email'),t('change_pw'),t('set_lang')]);
  add('privacy',[t('set_privacy')].concat(k.privacy.map(function(x){ return t('set_'+x); })));
  add('blocked',[t('set_blocked')]);
  add('notif',[t('inbox_t')].concat(k.notif.map(function(x){ return t('set_'+x); }),V36===true?[t('m_notif_t')]:[]));
  add('data',[t('set_data'),t('set_export'),t('privacy_p'),t('terms_p'),t('imprint_p'),t('del_t')]);
  add('help',[t('set_help'),t('set_contact'),t('set_bug')]);
  return ix; }
function setMainList(){ var k=setKeys(), m=S.me;
  return '<div class="setlist">'+
    setRow('#settings-profile','profile',t('edit_profile'),m?'@'+m.handle:'')+
    setRow('#settings-account','account',t('set_account'),S.user.email||'')+
    setRow('#settings-privacy','privacy',t('set_privacy'),onN(k.privacy))+
    setRow('#settings-notif','notif',t('inbox_t'),onN(k.notif))+
    setRow('#settings-data','data',t('set_data'),t('set_data_sub'))+
    setRow('#settings-help','help',t('set_help'),t('set_help_sub'))+
  '</div><div class="setlist" style="margin-top:28px">'+setBtn('logout2','logout',t('logout'),S.user.email||'')+'</div>'; }
function setSearchHTML(){ var q=SETQ.trim().toLowerCase(); if(!q) return setMainList();
  var seen={}, hits=setIndex().filter(function(x){ var key=x[0]+'|'+x[1]; if(seen[key]||x[0].toLowerCase().indexOf(q)<0) return false; seen[key]=1; return true; });
  if(!hits.length) return '<p class="sub">'+t('set_none')+'</p>';
  return '<div class="setlist">'+hits.map(function(x){ return setRow('#settings-'+x[1],x[1],x[0],t(SET_TITLE[x[1]])); }).join('')+'</div>'; }
function viewSettings(sec){
  if(!S.user) return viewLogin();
  if(BLOCKS===null){ BLOCKS=[]; data(sb.rpc('my_blocks')).then(function(r){ BLOCKS=r||[]; if(/^#settings/.test(location.hash)) render(false); }).catch(function(){}); }
  if(!sec||!SET_TITLE[sec]) return '<a class="back" href="#me">← '+t('nav_me')+'</a><h1>'+t('settings')+'</h1>'+
    '<div class="field setq"><label class="sr" for="set-q">'+t('set_search')+'</label><input id="set-q" type="search" autocomplete="off" placeholder="'+esc(t('set_search'))+'" value="'+esc(SETQ)+'"></div>'+
    '<div id="set-res">'+setSearchHTML()+'</div>';
  var k=setKeys(), body='';
  if(sec==='profile') body=S.me?meFormHTML(S.me):loadingBox();
  else if(sec==='account') body=
    '<form class="card form2" data-form="email"><div class="field"><label for="s-mail">'+t('set_email')+'</label><input id="s-mail" name="email" type="email" required autocomplete="email" value="'+esc(S.user.email||'')+'"></div><p class="sub" style="margin:0">'+t('set_email_hint')+'</p><div id="s-mail-msg" class="sub" role="status" style="margin:0"></div><div><button class="btn" type="submit">'+t('save')+'</button></div></form>'+
    '<div class="setlist" style="margin-top:22px">'+setRow('#newpw','privacy',t('change_pw'),'')+'</div>'+
    '<div class="swrow"><div class="grow"><strong>'+t('set_lang')+'</strong></div><div class="row" role="group" aria-label="'+esc(t('lang_aria'))+'">'+
      ['de','en'].map(function(l){ return '<button type="button" class="btn small'+(S.lang===l?' on':'')+'" data-act="lang" data-id="'+l+'" aria-pressed="'+(S.lang===l)+'">'+l.toUpperCase()+'</button>'; }).join('')+'</div></div>';
  else if(sec==='privacy') body=k.privacy.map(function(x){ return swRow(x); }).join('')+
    '<div class="setlist" style="margin-top:22px">'+setRow('#settings-blocked','blocked',t('set_blocked'),String(BLOCKS.length))+'</div>';
  else if(sec==='blocked') body=BLOCKS.length?BLOCKS.map(function(b){ return '<div class="swrow"><div class="grow"><strong>'+esc(b.display_name||('@'+b.handle))+'</strong></div><button type="button" class="btn small" data-act="unblock" data-id="'+esc(b.blocked)+'">'+t('unblock')+'</button></div>'; }).join(''):'<p class="sub">'+t('set_blocked_none')+'</p>';
  else if(sec==='notif') body=k.notif.map(function(x){ return swRow(x); }).join('')+
    (V36===true&&'Notification' in window&&Notification.permission!=='granted'?'<div class="swrow"><div class="grow"><strong>'+t('m_notif_t')+'</strong><p>'+t(Notification.permission==='denied'?'m_notif_denied':'m_notif_sub')+'</p></div>'+(Notification.permission==='default'?'<button type="button" class="btn small" data-act="c-notif2">'+t('m_notif_on')+'</button>':'')+'</div>':'');
  else if(sec==='data') body='<div class="setlist">'+setBtn('export','data',t('set_export'),t('set_export_sub'))+
      setRow('legal/datenschutz.html','link',t('privacy_p'),'',' target="_blank" rel="noopener"')+
      setRow('legal/nutzungsbedingungen.html','link',t('terms_p'),'',' target="_blank" rel="noopener"')+
      setRow('legal/impressum.html','link',t('imprint_p'),'',' target="_blank" rel="noopener"')+'</div>'+
    '<div class="sec danger"><h2>'+t('del_t')+'</h2><p class="sub">'+t('del_sub')+'</p><button type="button" class="btn small" data-act="delacct">'+t('del_btn')+'</button></div>';
  else if(sec==='help') body='<div class="setlist">'+
    setRow('mailto:'+SETMAIL,'account',t('set_contact'),SETMAIL)+
    setRow('mailto:'+SETMAIL+'?subject='+encodeURIComponent(t('set_bug_subj')),'help',t('set_bug'),t('set_bug_sub'))+'</div>';
  var back=sec==='blocked'?'#settings-privacy':'#settings';
  return '<a class="back" href="'+back+'">← '+t(sec==='blocked'?'set_privacy':'settings')+'</a><h1>'+t(SET_TITLE[sec])+'</h1>'+body;
}
/* Datenauskunft (Art. 15/20 DSGVO): eigene Zeilen holen (RLS liefert nur deine), als JSON-Datei speichern */
function exportData(){ if(!S.user) return; var u=S.user.id; toast(t('set_export_busy'));
  var q=[['profile','profiles','id'],['settings','user_settings','profile_id'],['going','attendance','profile_id'],['saved','bookmarks','profile_id'],
    ['following','follows','follower'],['followers','follows','artist'],['clubs_followed','venue_follows','profile_id'],['organizers_followed','organizer_follows','profile_id'],
    ['reviews','reviews','author'],['messages_sent','messages','sender'],['crew_posts','crew_posts','author'],['rides','rides','driver'],['ticket_offers','ticket_offers','profile_id'],
    ['events_submitted','events','created_by'],['blocked','blocks','blocker'],['notifications','notifications','profile_id']];
  Promise.all(q.map(function(x){ return sb.from(x[1]).select('*').eq(x[2],u).limit(10000).then(function(r){ return r.error?null:r.data; },function(){ return null; }); }))
    .then(function(res){ var out={exported_at:new Date().toISOString(),account:{id:u,email:S.user.email,created_at:S.user.created_at}};
      q.forEach(function(x,i){ out[x[0]]=res[i]; });
      var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}));
      a.download='rave-strngrs-daten-'+out.exported_at.slice(0,10)+'.json'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(a.href); },4000); toast(t('set_export_ok')); }); }
function saveSetting(k,v){ if(!S.user) return; S.settings[k]=v;
  var row={profile_id:S.user.id,updated_at:new Date().toISOString()}; row[k]=v;
  data(sb.from('user_settings').upsert(row)).catch(function(err){ loadSettings(); fail(err); }); }

/* ---------- Account tiers (DB 029): raver = free, promoter = paid, may add events ---------- */
function loadTier(){ if(!S.user) return Promise.resolve();
  return sb.rpc('my_tier').then(function(r){ if(r.error) throw r.error; S.tier=(r.data&&r.data[0])||{tier:'raver'}; render(false); })
    .catch(function(err){ S.tier={tier:'raver'}; if(window.console) console.error(err); }); }
function canAddEvents(){ return !!S.tier&&(S.tier.tier==='promoter'||S.tier.tier==='admin'); }
function fmtUntil(x){ return new Date(x).toLocaleDateString(locale(),{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Berlin'}); }
function tierLine(){ var x=S.tier; if(!x) return '';
  if(x.tier==='admin') return t('tier_admin');
  if(x.tier==='promoter') return t('tier_promoter',{d:fmtUntil(x.active_until)});
  return t('tier_raver'); }
function viewPromoter(){
  var back='<a class="back" href="#me">← '+t('back')+'</a><h1>'+t('pro_t')+'</h1>';
  if(!S.user) return back+'<div class="empty">'+t('login_need')+'<div class="row" style="justify-content:center;margin-top:12px"><a class="btn primary" href="#login" data-act="loginhere">'+t('to_login')+'</a></div></div>';
  if(!S.tier) return back+loadingBox();
  if(canAddEvents()) return back+'<div class="card"><p>'+esc(tierLine())+'</p><div class="row"><a class="btn primary" href="#new-event">+ '+t('add_event')+'</a></div></div>';
  var x=S.tier, ended=x.active_until?'<p>'+t('tier_ended',{d:fmtUntil(x.active_until)})+'</p>':'';
  var info='<p class="sub">'+t('pro_lead')+'</p><ul class="sub" style="padding-left:20px;line-height:1.6"><li>'+t('pro_b1')+'</li><li>'+t('pro_b2')+'</li><li>'+t('pro_b3')+'</li></ul>';
  if(x.request_status==='pending') return back+info+'<div class="card">'+ended+'<p>'+t('pro_pending')+'</p></div>';
  return back+info+'<div class="card">'+ended+(x.request_status==='rejected'?'<p>'+t('pro_rejected')+'</p>':'')+
    '<form class="form" data-form="promoter"><div class="field"><label for="p-org">'+t('pro_org')+'</label><input id="p-org" name="org" type="text" maxlength="80" required></div>'+
    '<div class="field"><label for="p-web">'+t('pro_web')+'</label><input id="p-web" name="web" type="text" maxlength="300" placeholder="https://"></div>'+
    '<div class="field"><label for="p-note">'+t('pro_note')+'</label><textarea id="p-note" name="note" maxlength="1000"></textarea></div>'+
    '<div><button class="btn primary" type="submit">'+t('pro_send')+'</button></div></form></div>';
}

/* ---------- Views: new event ---------- */
function viewNew(){
  if(!S.user) return '<a class="back" href="#events">← '+t('back')+'</a><h1>'+t('new_title')+'</h1><div class="empty">'+t('login_need')+'<div class="row" style="justify-content:center;margin-top:12px"><a class="btn primary" href="#login" data-act="loginhere">'+t('to_login')+'</a></div></div>';
  if(!S.tier) return '<a class="back" href="#events">← '+t('back')+'</a><h1>'+t('new_title')+'</h1>'+loadingBox();
  if(!canAddEvents()) return '<a class="back" href="#events">← '+t('back')+'</a><h1>'+t('new_title')+'</h1><div class="card"><p><b style="color:var(--text)">'+t('pro_need')+'</b></p><p>'+t('pro_b1')+'</p><div class="row"><a class="btn primary" href="#promoter">'+t('pro_t')+'</a></div></div>';
  var g=GENRES.map(function(x){ return '<label class="chipcheck"><input type="checkbox" name="genre" value="'+esc(x)+'"><span>'+esc(x)+'</span></label>'; }).join('');
  return '<a class="back" href="#events">← '+t('back')+'</a><h1>'+t('new_title')+'</h1><p class="sub">'+t(S.tier.tier==='admin'||S.tier.trusted?'new_sub_live':'new_sub')+'</p>'+
    '<form class="form" data-form="event" novalidate>'+
    '<div class="field"><label for="n-title">'+t('f_title')+'</label><input id="n-title" name="title" type="text" maxlength="140"></div>'+
    '<div class="field vpick"><label for="n-venue-q">'+t('f_venue')+'</label><input id="n-venue-q" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="n-venue-list" aria-describedby="n-venue-hint" autocomplete="off" placeholder="'+esc(t('f_venue_search'))+'">'+
      '<input type="hidden" id="n-venue" name="venue"><ul id="n-venue-list" class="vlist" role="listbox" aria-label="'+esc(t('f_venue'))+'" hidden></ul><span id="n-venue-st" class="sr" role="status" aria-live="polite"></span>'+
      '<p id="n-venue-hint" class="sub" style="margin:4px 0 0;font-size:0.8125rem">'+t('f_venue_missing')+'</p></div>'+
    '<div class="form2"><div class="field"><label for="n-date">'+t('f_date')+'</label><input id="n-date" name="date" type="date" min="'+TODAY+'"></div>'+
    '<div class="field"><label for="n-time">'+t('f_time')+'</label><input id="n-time" name="time" type="time" value="23:00"></div></div>'+
    '<div class="field"><label for="n-end">'+t('f_end')+'</label><input id="n-end" name="end" type="date" min="'+TODAY+'"></div>'+
    '<div class="field"><label for="n-kind">'+t('f_kind')+'</label><select id="n-kind" name="kind"><option value="club">'+t('type_club')+'</option><option value="festival">'+t('type_fest')+'</option></select></div>'+
    '<div class="field"><label>'+t('f_genres')+'</label><div class="chips">'+g+'</div></div>'+
    '<div class="field"><label for="n-lineup">'+t('f_lineup')+'</label><input id="n-lineup" name="lineup" type="text"></div>'+
    '<div class="field"><label for="n-link">'+t('f_link')+'</label><input id="n-link" name="link" type="url" placeholder="https://"></div>'+
    '<div class="form2"><div class="field"><label for="n-price">'+t('f_price')+'</label><input id="n-price" name="price" type="text" maxlength="40"></div>'+
    '<div class="field"><label for="n-ts">'+t('f_tstatus')+'</label><select id="n-ts" name="tstatus"><option value="">'+t('tix_unknown')+'</option><option value="available">'+t('tix_available')+'</option><option value="few">'+t('tix_few')+'</option><option value="sold_out">'+t('tix_sold_out')+'</option></select></div></div>'+
    '<label class="row" style="gap:10px"><input type="checkbox" name="nophone" style="width:20px;height:20px;accent-color:#e4262e"> '+t('f_nophone')+'</label>'+
    '<div id="form-err" class="sub" style="color:var(--accent);margin:0" role="alert"></div>'+
    (S.tier.tier==='admin'||S.tier.trusted?'':'<p class="sub" id="n-review" style="margin:0;font-size:0.8125rem">'+t('f_review_hint')+'</p>')+
    '<div><button class="btn primary" type="submit"'+(S.tier.tier==='admin'||S.tier.trusted?'':' aria-describedby="n-review"')+'>'+t('f_submit')+'</button></div></form>';
}
/* Club-Suche im Event-Formular (Combobox nach WAI-ARIA): tippen filtert VENUES nach Name/Stadt,
   Pfeiltasten + Enter oder Klick wählen, Escape schließt. Die ID landet im versteckten Feld "venue". */
function normQ(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''); }
function venueHits(q){
  q=normQ(q).trim(); if(!q) return [];
  return VENUES.filter(function(v){ return normQ(v.name+' '+v.city).indexOf(q)>=0; }).sort(function(a,b){
    var an=normQ(a.name).indexOf(q)===0?0:1, bn=normQ(b.name).indexOf(q)===0?0:1;
    return an-bn||a.name.localeCompare(b.name,'de'); }).slice(0,8);
}
function vpickClose(inp){ var list=document.getElementById('n-venue-list'); if(list) list.hidden=true; inp.setAttribute('aria-expanded','false'); inp.removeAttribute('aria-activedescendant'); }
function vpickRender(inp){
  var list=document.getElementById('n-venue-list'), st=document.getElementById('n-venue-st'), hits=venueHits(inp.value);
  if(!list) return;
  inp.removeAttribute('aria-activedescendant');
  if(!inp.value.trim()){ list.innerHTML=''; vpickClose(inp); st.textContent=''; return; }
  list.innerHTML=hits.length?hits.map(function(v,i){ return '<li role="option" id="vopt-'+i+'" data-act="vpick" data-id="'+v.id+'" aria-selected="false">'+esc(v.name)+' <span>'+esc(v.city)+'</span></li>'; }).join(''):'<li class="none">'+t('f_venue_none')+'</li>';
  list.hidden=false; inp.setAttribute('aria-expanded','true');
  st.textContent=hits.length?t('f_venue_n',{n:hits.length}):t('f_venue_none');
}
function vpickSet(id){
  var v=venue(+id), inp=document.getElementById('n-venue-q'), hid=document.getElementById('n-venue'); if(!v||!inp||!hid) return;
  hid.value=v.id; inp.value=v.name+' · '+v.city; vpickClose(inp);
  document.getElementById('n-venue-st').textContent=t('f_venue_sel',{v:v.name}); inp.focus();
}
function vpickMove(inp,d){
  var opts=document.querySelectorAll('#n-venue-list [role=option]'); if(!opts.length) return;
  var cur=-1; for(var i=0;i<opts.length;i++){ if(opts[i].getAttribute('aria-selected')==='true') cur=i; }
  var n=cur<0?(d>0?0:opts.length-1):(cur+d+opts.length)%opts.length;
  for(var j=0;j<opts.length;j++) opts[j].setAttribute('aria-selected',j===n?'true':'false');
  inp.setAttribute('aria-activedescendant',opts[n].id); if(opts[n].scrollIntoView) opts[n].scrollIntoView({block:'nearest'});
}

function resetLeft(){ var u=0; try{ u=+sessionStorage.getItem('rs-reset-until')||0; }catch(e){} return Math.max(0,Math.ceil((u-Date.now())/1000)); }
var resetTick=null;
function viewReset(){
  var left=resetLeft(), sent=S.resetSent;
  /* Countdown: nur den Button-Text aktualisieren, nicht die ganze Seite neu zeichnen (sonst springt sie jede Sekunde) */
  if(left&&!resetTick) resetTick=setInterval(function(){
    var l=resetLeft(), b=document.querySelector('form[data-form=reset] button[type=submit]');
    if(location.hash!=='#reset'||!l){ clearInterval(resetTick); resetTick=null; if(location.hash==='#reset'&&b){ b.disabled=false; b.textContent=t(S.resetSent?'reset_again':'reset_btn'); } return; }
    if(b) b.textContent=t('reset_wait',{n:l}); },1000);
  var steps='<ol class="steps">'+[t('reset_s1'),t('reset_s2'),t('reset_s3')].map(function(x,i){ return '<li><span>'+(i+1)+'</span>'+esc(x)+'</li>'; }).join('')+'</ol>';
  var box=sent?'<div class="nophone"><div><b>'+t('reset_sent_t')+'</b><br>'+esc(t('reset_sent_d',{mail:sent}))+'</div></div>':'';
  return '<a class="back" href="#login">← '+t('reset_back')+'</a><h1>'+t('reset_t')+'</h1><p class="sub">'+t('reset_intro')+'</p>'+steps+box+
    '<form class="form" data-form="reset" novalidate><div class="field"><label for="r-mail">'+t('email')+'</label><input id="r-mail" name="email" type="email" autocomplete="email" value="'+esc(S.resetMail||'')+'" required></div>'+
    '<div id="reset-err" class="sub" style="color:var(--accent);margin:0" role="alert">'+esc(S.resetErr||'')+'</div>'+
    '<button class="btn primary" type="submit"'+(left?' disabled':'')+'>'+(left?t('reset_wait',{n:left}):(sent?t('reset_again'):t('reset_btn')))+'</button></form>';
}
function viewLinkBad(){
  return '<h1>'+t('link_bad_t')+'</h1><div class="empty" style="text-align:left">'+t('link_bad_d')+'</div>'+
    '<div class="row" style="margin-top:16px"><a class="btn primary" href="#reset">'+t('link_new')+'</a><a class="btn" href="#login">'+t('reset_back')+'</a></div>';
}
function viewNewPw(){
  if(!S.user) return '<h1>'+t('newpw_t')+'</h1><div class="empty">'+t('newpw_need')+'</div>';
  return '<a class="back" href="#me">← '+t('back')+'</a><h1>'+t('newpw_t')+'</h1>'+
    '<form data-form="newpw" class="card" style="margin-top:16px" autocomplete="on"><input type="email" name="username" value="'+esc(S.user.email||'')+'" autocomplete="username" hidden>'+
    '<div class="field"><label for="np-1">'+t('newpw_l')+'</label><input id="np-1" name="pw" type="password" minlength="8" autocomplete="new-password" required></div>'+
    '<div class="field"><label for="np-2">'+t('newpw_l2')+'</label><input id="np-2" name="pw2" type="password" minlength="8" autocomplete="new-password" required></div>'+
    '<div id="np-err" class="sub" style="color:var(--accent);margin:0 0 10px" role="alert"></div><button class="btn primary" type="submit">'+t('newpw_btn')+'</button></form>';
}

/* ---------- Views: admin ---------- */
function viewAdmin(){
  if(!S.me||S.me.role!=='admin') return '<div class="empty">'+t('login_need')+'</div>';
  if(cache.admin===null){
    cache.admin='loading';
    Promise.all([
      data(sb.from('artist_verifications').select('id,artist_name,proof_links,note,created_at,profile_id,profiles!artist_verifications_profile_id_fkey(handle,display_name,avatar_url)').eq('status','pending').order('created_at',{ascending:true})),
      data(sb.from('events').select('id,title,starts_at,venue_id,source_url,created_by,status,review_state,review_note').or('status.eq.pending,review_state.eq.unclear').neq('status','cancelled').order('starts_at',{ascending:true}))
        .then(function(evs){ /* wer hat eingetragen (created_by setzt der DB-Trigger): Handles nachladen */
          var ids=evs.map(function(e){ return e.created_by; }).filter(function(x,i,arr){ return x&&arr.indexOf(x)===i; });
          if(!ids.length) return evs;
          return data(sb.from('profiles').select('id,handle').in('id',ids)).then(function(ps){ var m={}; ps.forEach(function(p){ m[p.id]=p; }); evs.forEach(function(e){ e.creator=m[e.created_by]||null; }); return evs; },function(){ return evs; }); }),
      data(sb.from('reports').select('id,reason,kind,ref_id,target_user,note,snippet,details,created_at,target_profile,target_event').eq('status','open').order('created_at',{ascending:true})),
      sb.rpc('admin_ref_stats',{p_days:30}).then(function(x){ return (x&&x.data)||[]; },function(){ return []; }),
      data(sb.from('promoter_requests').select('id,org_name,website,note,created_at,profiles!promoter_requests_profile_id_fkey(handle,display_name)').eq('status','pending').order('created_at',{ascending:true})).catch(function(){ return []; }),
      data(sb.from('promoters').select('profile_id,org_name,active_until,profiles(handle,display_name)').gt('active_until',new Date().toISOString()).order('active_until',{ascending:true})).catch(function(){ return []; })
    ]).then(function(r){ cache.admin={verif:r[0],events:r[1],reports:r[2],refs:r[3]||[],proReq:r[4]||[],pros:r[5]||[]}; if(location.hash==='#admin') render(false); })
      .catch(function(err){ cache.admin={verif:[],events:[],reports:[],refs:[],proReq:[],pros:[]}; fail(err); });
  }
  var a=cache.admin;
  if(a==='loading') return '<h1>'+t('admin_t')+'</h1>'+loadingBox();
  var ver=a.verif.length?a.verif.map(function(x){
    var links=(x.proof_links||[]).map(function(u){ var s=safeUrl(u); return s?'<a class="link" href="'+esc(s)+'" target="_blank" rel="noopener nofollow">'+esc(host(s))+'</a>':esc(u); }).join(' · ');
    return '<div class="card" style="margin-bottom:8px"><p><b style="color:var(--text)">'+esc(x.artist_name)+'</b> · '+(x.profiles?'<a class="link" href="#u-'+esc(x.profiles.handle)+'">@'+esc(x.profiles.handle)+'</a>':'')+'</p><p>'+(links||'–')+'</p>'+
      '<div class="row"><button type="button" class="btn small primary" data-act="adm-approve" data-id="'+x.id+'">'+t('approve')+'</button><button type="button" class="btn small" data-act="adm-reject" data-id="'+x.id+'">'+t('reject')+'</button></div></div>'; }).join(''):emptyBox(t('none_yet'));
  var evs=a.events.length?a.events.map(function(x){ var v=venue(x.venue_id), p=berlinParts(new Date(x.starts_at)), s=safeUrl(x.source_url);
    var badge=x.review_state==='unclear'?' <span class="tag hot">'+t('rev_unclear')+'</span>':(x.status==='pending'?' <span class="tag">'+t('rev_waiting')+'</span>':'');
    return '<div class="card" style="margin-bottom:8px"><p><a class="link" href="#event-'+x.id+'"><b style="color:var(--text)">'+esc(x.title)+'</b></a>'+badge+(x.status==='published'?' <span class="tag">'+t('rev_live')+'</span>':'')+'</p><p>'+esc(p.date)+' '+esc(p.time)+' · '+esc(v?v.name+', '+v.city:'?')+(s?' · <a class="link" href="'+esc(s)+'" target="_blank" rel="noopener nofollow">'+esc(host(s))+'</a>':'')+'</p>'+
      (x.created_by?'<p class="sub" style="margin:4px 0 8px">'+t('adm_by',{u:x.creator?'<a class="link" href="#u-'+esc(x.creator.handle)+'">@'+esc(x.creator.handle)+'</a>':esc(String(x.created_by).slice(0,8))})+'</p>':'')+
      (x.review_note?'<p class="sub" style="margin:4px 0 8px">'+t('rev_note')+': '+esc(x.review_note)+'</p>':'')+
      '<div class="row"><button type="button" class="btn small primary" data-act="adm-publish" data-id="'+x.id+'">'+t('publish')+'</button><button type="button" class="btn small" data-act="adm-cancel" data-id="'+x.id+'">'+t('reject')+'</button></div></div>'; }).join(''):emptyBox(t('none_yet'));
  var reps=a.reports.length?a.reports.map(function(x){
    var ev=x.target_event||(x.kind==='event'?x.ref_id:null), who=x.target_user||x.target_profile;
    var target=ev?'<a class="link" href="#event-'+(+ev)+'">Event #'+(+ev)+'</a>':esc(x.kind||'profile')+(who?' · '+esc(String(who).slice(0,8)):'')+(x.ref_id&&x.kind!=='event'?' #'+(+x.ref_id):'');
    var txt=x.note||x.details;
    return '<div class="card" style="margin-bottom:8px"><p><b style="color:var(--text)">'+esc(x.reason)+'</b> · '+target+'</p>'+(txt?'<p>'+esc(txt)+'</p>':'')+(x.snippet?'<p class="sub">„'+esc(x.snippet)+'“</p>':'')+
      '<div class="row"><button type="button" class="btn small" data-act="adm-report" data-id="'+x.id+'">'+t('done')+'</button></div></div>'; }).join(''):emptyBox(t('none_yet'));
  var refs=(a.refs||[]).length?'<table class="reftab"><thead><tr><th></th><th>'+t('ref_visits')+'</th><th>'+t('ref_signups')+'</th></tr></thead><tbody>'+a.refs.map(function(x){ return '<tr><td>'+esc(x.ref)+'</td><td>'+(+x.visits)+'</td><td>'+(+x.signups)+'</td></tr>'; }).join('')+'</tbody></table>':emptyBox(t('none_yet'));
  var who=function(p){ return p?'<a class="link" href="#u-'+esc(p.handle)+'">@'+esc(p.handle)+'</a>':''; };
  var proReq=a.proReq.length?a.proReq.map(function(x){ var s=safeUrl(x.website||'');
    return '<div class="card" style="margin-bottom:8px"><p><b style="color:var(--text)">'+esc(x.org_name)+'</b> · '+who(x.profiles)+'</p>'+
      (x.website?'<p>'+(s?'<a class="link" href="'+esc(s)+'" target="_blank" rel="noopener nofollow">'+esc(host(s))+'</a>':esc(x.website))+'</p>':'')+(x.note?'<p>'+esc(x.note)+'</p>':'')+
      '<div class="row"><button type="button" class="btn small primary" data-act="adm-pro-ok" data-id="'+x.id+'" data-m="1">'+t('adm_m1')+'</button><button type="button" class="btn small primary" data-act="adm-pro-ok" data-id="'+x.id+'" data-m="12">'+t('adm_m12')+'</button><button type="button" class="btn small" data-act="adm-pro-no" data-id="'+x.id+'">'+t('reject')+'</button></div></div>'; }).join(''):emptyBox(t('none_yet'));
  var pros=a.pros.length?a.pros.map(function(x){
    return '<div class="card" style="margin-bottom:8px"><p><b style="color:var(--text)">'+esc(x.org_name||'–')+'</b> · '+who(x.profiles)+' · '+t('adm_until',{d:fmtUntil(x.active_until)})+'</p>'+
      '<div class="row"><button type="button" class="btn small" data-act="adm-pro-ext" data-id="'+esc(x.profile_id)+'" data-m="1">'+t('adm_plus1')+'</button><button type="button" class="btn small" data-act="adm-pro-ext" data-id="'+esc(x.profile_id)+'" data-m="0">'+t('adm_end')+'</button></div></div>'; }).join(''):emptyBox(t('none_yet'));
  return '<a class="back" href="#me">← '+t('back')+'</a><h1>'+t('admin_t')+'</h1>'+
    '<div class="sec"><h2>'+t('adm_pro')+'</h2>'+proReq+'</div><div class="sec"><h2>'+t('adm_pro_act')+'</h2>'+pros+'</div>'+
    '<div class="sec"><h2>'+t('adm_refs')+'</h2><p class="sub">'+t('adm_refs_sub')+'</p>'+refs+'</div><div class="sec"><h2>'+t('adm_verif')+'</h2>'+ver+'</div><div class="sec"><h2>'+t('adm_events')+'</h2>'+evs+'</div><div class="sec"><h2>'+t('adm_reports')+'</h2>'+reps+'</div>';
}

/* ---------- Map: MapLibre GL (GPU) on OpenFreeMap vector tiles, restyled grey ---------- */
var ML=null, MLDIV=null, MLREADY=false, MLFAIL=false, MLWANT=null;
var DE_BOUNDS=[[5.6,47.1],[15.3,55.1]];
var HOME={lon:6.9603,lat:50.9375,z:11.5}; /* Startstadt Köln: Karte startet hier, solange kein Standort freigegeben ist */
var MAPSTYLE='https://tiles.openfreemap.org/styles/liberty';
function mapEvents(){ return EVENTS.filter(function(e){ return inWindow(e) && (!S.genre || e.genres.indexOf(S.genre)>-1); }).sort(function(a,b){ return a.off-b.off; }); }
function venueEvents(id,list){ return (list||mapEvents()).filter(function(e){ return e.v===id; }); }
function evCountLabel(n){ return n===1?t('ev_one'):t('ev_many',{n:n}); }
function starsHTML(x){ var r=Math.round(x||0), s=''; for(var i=1;i<=5;i++) s+='<span class="'+(i<=r?'on':'')+'">★</span>'; return '<span class="stars5" aria-label="'+(x||0)+' / 5">'+s+'</span>'; }
function ratingLine(id){ var r=RATINGS[id]; return r&&r.n?'<span class="rate">'+starsHTML(r.avg)+' <b>'+String(r.avg).replace('.',S.lang==='de'?',':'.')+'</b> <em>('+r.n+')</em></span>':'<span class="rate none">'+t('no_rating')+'</span>'; }
function isApple(){ var u=navigator.userAgent||''; return /iPhone|iPad|iPod|Macintosh/.test(u)&&!/Android/.test(u); }
function routeUrl(v){ /* Apple-Geräte -> Apple Karten, sonst Google Maps */
  return isApple() ? 'https://maps.apple.com/?daddr='+v.lat+','+v.lon+'&dirflg=d' : 'https://www.google.com/maps/dir/?api=1&destination='+v.lat+','+v.lon; }

function sheetHTML(){
  var v=S.mapSel?venue(S.mapSel):null;
  if(!v) return '';
  var evs=venueEvents(v.id).slice(0,3), vf=has(S.vfollow,v.id);
  var rows=evs.map(function(e){ var d=dayOf(e.off);
    return '<a class="evrow" href="#event-'+e.id+'"><b>'+esc(fmtDow(d))+' '+d.getDate()+'. '+esc(fmtMonth(d))+'</b><div><strong>'+esc(e.title)+'</strong><p>'+(e.time?esc(e.time):t('tba'))+' · '+esc(e.genres.join(', '))+'</p></div></a>'; }).join('');
  var more=venueEvents(v.id).length-evs.length;
  return '<div class="sheet-grip" aria-hidden="true"></div><button type="button" class="sheet-x" data-act="sheetclose" aria-label="'+esc(t('close'))+'">✕</button>'+
    '<p class="kicker" style="margin:0 0 6px">'+esc(v.city)+(v.kind!=='club'?' · '+esc(t('kind_'+v.kind)):'')+'</p>'+
    '<h2><a href="#club-'+v.id+'">'+esc(v.name)+'</a></h2>'+ratingLine(v.id)+
    '<p class="addr">'+esc(v.addr||v.city)+(v.approx?' · '+t('approx'):'')+'</p>'+
    (rows?'<div class="sheet-evs">'+rows+'</div>'+(more>0?'<p class="addr">+ '+evCountLabel(more)+'</p>':''):'<p class="sub" style="font-size:0.875rem">'+t('no_ev_here')+'</p>')+
    '<div class="row" style="margin-top:12px"><a class="btn small primary" href="#club-'+v.id+'">'+t('open_club')+' →</a>'+
    '<a class="btn small" href="'+esc(routeUrl(v))+'" target="_blank" rel="noopener">'+t('route')+' ↗</a>'+
    '<button type="button" class="btn small'+(vf?' on':'')+'" data-act="vfollow" data-id="'+v.id+'" aria-pressed="'+vf+'">'+(vf?'✓ '+t('following'):'+ '+t('follow'))+'</button></div>';
}
var MLPOP=null, MLPINNED=false, MLHOVERT=null;
function isFine(){ return !!(window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches); }
function popHTML(id){
  var v=venue(id); if(!v) return '';
  var evs=venueEvents(v.id).slice(0,2), more=venueEvents(v.id).length-evs.length;
  var rows=evs.map(function(e){ var d=dayOf(e.off);
    return '<a class="evrow" href="#event-'+e.id+'"><b>'+esc(fmtDow(d))+' '+d.getDate()+'.'+(d.getMonth()+1)+'. · '+(e.time?esc(e.time):t('tba'))+'</b><div><strong>'+esc(e.title)+'</strong></div></a>'; }).join('');
  return '<p class="kicker" style="margin:0 0 4px">'+esc(v.city)+(v.kind!=='club'?' · '+esc(t('kind_'+v.kind)):'')+'</p>'+
    '<h3 class="pop-t"><a href="#club-'+v.id+'">'+esc(v.name)+'</a></h3>'+ratingLine(v.id)+
    '<p class="addr">'+esc(v.addr||v.city)+'</p>'+
    (rows?'<div class="sheet-evs">'+rows+'</div>'+(more>0?'<p class="addr">+ '+evCountLabel(more)+'</p>':''):'<p class="addr">'+t('no_ev_here')+'</p>')+
    '<div class="row" style="margin-top:10px"><a class="btn small primary" href="#club-'+v.id+'">'+t('open_club')+' →</a><a class="btn small" href="'+esc(routeUrl(v))+'" target="_blank" rel="noopener">'+t('route')+' ↗</a></div>';
}
function closePop(){ clearTimeout(MLHOVERT); if(MLPOP){ MLPOP.remove(); MLPOP=null; } MLPINNED=false; }
function showPopup(id,pinned){
  var v=venue(id); if(!v||!ML) return;
  clearTimeout(MLHOVERT);
  if(MLPOP&&MLPINNED&&!pinned) return;
  if(MLPOP){ MLPOP.remove(); MLPOP=null; }
  MLPINNED=!!pinned; S.mapSel=pinned?id:S.mapSel; markSel();
  MLPOP=new maplibregl.Popup({focusAfterOpen:false,anchor:(ML.project([v.lon,v.lat]).y>360?'bottom':'top'),closeButton:true,closeOnClick:false,closeOnMove:false,offset:14,maxWidth:'290px',className:'rs-pop'+(pinned?' pinned':'')})
    .setLngLat([v.lon,v.lat]).setHTML(popHTML(id)).addTo(ML);
  var pe=MLPOP.getElement();
  pe.addEventListener('mouseenter',function(){ clearTimeout(MLHOVERT); });
  pe.addEventListener('mouseleave',function(){ if(!MLPINNED){ clearTimeout(MLHOVERT); MLHOVERT=setTimeout(closePop,250); } });
  MLPOP.on('close',function(){ MLPINNED=false; MLPOP=null; S.mapSel=null; markSel(); });
}
function setSheet(){ if(!S.mapSel) closePop();
  return;
  var s=document.getElementById('sheet'); if(!s) return;
  var h=sheetHTML(); s.innerHTML=h; s.classList.toggle('open',!!h);
}
function venueListHTML(){
  var list=mapEvents();
  var vs=VENUES.slice().sort(function(a,b){ return a.city.localeCompare(b.city,'de')||a.name.localeCompare(b.name,'de'); });
  return vs.map(function(v){ var n=venueEvents(v.id,list).length;
    if(v.kind!=='club'&&!n) return '';
    var r=RATINGS[v.id];
    return '<button type="button" class="person" data-act="mapvenue" data-id="'+v.id+'"><div class="grow"><strong>'+esc(v.name)+'</strong><p>'+esc(v.city)+' · '+(n?evCountLabel(n):t('zero'))+(r&&r.n?' · ★ '+r.avg:'')+'</p></div></button>'; }).join('');
}
function viewMap(){
  var list=mapEvents(), vs={}; list.forEach(function(e){ vs[e.v]=1; });
  return '<h1>'+t('map_title')+'</h1><p class="sub">'+t('map_sub')+'</p>'+
    '<div class="filters two">'+
      '<div class="field"><label for="m-when">'+t('when')+'</label><select id="m-when" data-sel="when">'+whenOptions()+'</select></div>'+
      '<div class="field" style="align-self:end"><button type="button" class="chip" data-act="onlyev" aria-pressed="'+S.onlyEvents+'" style="min-height:44px">'+t('only_events')+'</button></div>'+
    '</div>'+
    '<div class="chips" style="margin-top:12px">'+genreChips()+'</div>'+
    '<p class="count">'+t('summary_map',{v:Object.keys(vs).length,e:list.length})+'</p>'+
    '<div class="mapbox" id="mapbox">'+
      '<div id="mapslot" class="mapslot"></div>'+
      '<div class="mapctl">'+
        '<button type="button" data-act="zin" aria-label="'+esc(t('zoom_in'))+'">+</button>'+
        '<button type="button" data-act="zout" aria-label="'+esc(t('zoom_out'))+'">−</button>'+
        '<button type="button" data-act="zfit" aria-label="'+esc(t('zoom_reset'))+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>'+
        '<button type="button" data-act="mylocate" aria-label="'+esc(t('loc_me'))+'"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><circle cx="12" cy="12" r="7.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22"/></svg></button>'+
      '</div>'+
      '<div class="maplegend"><span><i></i>'+t('leg_ev')+'</span><span><i class="off"></i>'+t('leg_none')+'</span></div>'+
      
    '</div>'+
    '<div class="sec"><h2>'+t('venues_t')+'</h2><div class="people" id="venuelist">'+venueListHTML()+'</div></div>';
}
function venueGeo(){
  var list=mapEvents();
  return {type:'FeatureCollection',features:VENUES.map(function(v){
    var n=venueEvents(v.id,list).length;
    if((S.onlyEvents||v.kind!=='club')&&!n) return null;
    return {type:'Feature',geometry:{type:'Point',coordinates:[v.lon,v.lat]},properties:{id:v.id,name:v.name,n:n,ev:n?1:0}};
  }).filter(Boolean)};
}
/* Turn the light "positron" style into a steel-grey night map (not pitch black). */
/* Farbige Karte (OpenFreeMap „Liberty“). Wir ändern nur die Ortsnamen auf die App-Sprache (Deutschland, Niedersachsen …),
   Rückfall: Name vor Ort. */
function localStyle(st){
  (st.layers||[]).forEach(function(l){
    if(l.type==='symbol'&&l.layout&&l.layout['text-field']&&JSON.stringify(l.layout['text-field']).indexOf('name')>=0&&!/shield|ref|housenum/.test(l.id))
      l.layout['text-field']=S.lang==='de'
        ?['coalesce',['get','name:de'],['get','name_de'],['get','name']]
        :['coalesce',['get','name:en'],['get','name_en'],['get','name']];
  });
  return st;
}
var FALLBACK_STYLE={version:8,glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',sources:{},layers:[{id:'bg',type:'background',paint:{'background-color':'#f2efe9'}}]};
function loadML(cb){
  if(window.maplibregl) return cb();
  var css=document.createElement('link'); css.rel='stylesheet'; css.href='vendor/maplibre-gl.css'; document.head.appendChild(css);
  var s=document.createElement('script'); s.src='vendor/maplibre-gl.js'; s.onload=cb; s.onerror=function(){ MLFAIL=true; mountMap(); }; document.head.appendChild(s);
}
function addVenueLayers(){
  var m=ML; if(MLREADY||m.getSource('venues')) return;
  var font=['Noto Sans Bold'];
  m.addSource('venues',{type:'geojson',data:venueGeo(),cluster:true,clusterRadius:42,clusterMaxZoom:12,clusterProperties:{ev:['+',['get','ev']],n:['+',['get','n']]}});
  m.addLayer({id:'cl',type:'circle',source:'venues',filter:['has','point_count'],paint:{
    'circle-color':['case',['>',['get','ev'],0],'#ff2b1c','#5a5a62'],'circle-stroke-color':'#111113','circle-stroke-width':2,
    'circle-radius':['step',['get','point_count'],15,5,19,15,24]}});
  m.addLayer({id:'cl-n',type:'symbol',source:'venues',filter:['has','point_count'],layout:{'text-field':['to-string',['get','point_count']],'text-font':font,'text-size':13,'text-allow-overlap':true},paint:{'text-color':['case',['>',['get','ev'],0],'#0a0a0a','#efece6']}});
  m.addLayer({id:'pt-sel',type:'circle',source:'venues',filter:['==',['get','id'],-1],paint:{'circle-radius':16,'circle-color':'rgba(255,43,28,.18)','circle-stroke-color':'#efece6','circle-stroke-width':2}});
  m.addLayer({id:'pt',type:'circle',source:'venues',filter:['!',['has','point_count']],paint:{
    'circle-color':['case',['>',['get','n'],0],'#ff2b1c','#6b6b73'],'circle-radius':['case',['>',['get','n'],0],8,5.5],
    'circle-stroke-color':'#111113','circle-stroke-width':1.5}});
  m.addLayer({id:'pt-name',type:'symbol',source:'venues',filter:['!',['has','point_count']],minzoom:10.5,layout:{'text-field':['get','name'],'text-font':font,'text-size':12,'text-offset':[0.9,0],'text-anchor':'left','text-optional':true},paint:{'text-color':'#efece6','text-halo-color':'#1a1a1d','text-halo-width':1.5}});
  m.on('click','cl',function(e){
    var f=e.features[0], src=m.getSource('venues');
    Promise.resolve(src.getClusterExpansionZoom(f.properties.cluster_id)).then(function(z){ m.easeTo({center:f.geometry.coordinates,zoom:Math.min(z+0.3,15),duration:450}); });
  });
  m.addLayer({id:'pt-hit',type:'circle',source:'venues',filter:['!',['has','point_count']],paint:{'circle-radius':20,'circle-color':'#000','circle-opacity':0}});
  var fine=isFine();
  m.on('click','pt-hit',function(e){ var f=e.features[0]; var id=+f.properties.id; var v=venue(id); if(v) m.easeTo({center:[v.lon,v.lat],offset:[0,110],duration:300}); showPopup(id,true); });
  if(fine){
    m.on('mouseenter','pt-hit',function(e){ m.getCanvas().style.cursor='pointer'; showPopup(+e.features[0].properties.id,false); });
    m.on('mouseleave','pt-hit',function(){ m.getCanvas().style.cursor=''; clearTimeout(MLHOVERT); MLHOVERT=setTimeout(function(){ if(!MLPINNED) closePop(); },300); });
  }
  m.on('click',function(e){ var hit=m.queryRenderedFeatures(e.point,{layers:['pt-hit','cl']}); if(!hit.length&&MLPOP){ closePop(); S.mapSel=null; markSel(); } });
  m.on('mouseenter','cl',function(){ m.getCanvas().style.cursor='pointer'; }); m.on('mouseleave','cl',function(){ m.getCanvas().style.cursor=''; });
  MLREADY=true; markSel();
  if(MLWANT){ var w=MLWANT; MLWANT=null; flyToVenue(w); }
}
function createMap(){
  MLDIV=document.createElement('div'); MLDIV.className='glmap';
  document.getElementById('mapslot').appendChild(MLDIV);
  var go=function(style){
    try{
      ML=new maplibregl.Map({container:MLDIV,style:style,center:[HOME.lon,HOME.lat],zoom:HOME.z,maxBounds:[[1.5,45],[19.5,57]],minZoom:4.5,maxZoom:17,attributionControl:{compact:true},dragRotate:false,pitchWithRotate:false,touchPitch:false});
      ML.touchZoomRotate.disableRotation();
      ML.on('load',function(){ ML.resize(); addVenueLayers(); mapLocate(false); });
      /* once the user moves the map, the start position must not jump anymore */
      ['pointerdown','wheel','touchstart','keydown'].forEach(function(n){ MLDIV.addEventListener(n,function(){ MLTOUCHED=true; },{passive:true}); });
    }catch(err){ MLFAIL=true; ML=null; mountMap(); }
  };
  fetch(MAPSTYLE).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(st){ go(localStyle(st)); }).catch(function(){ go(FALLBACK_STYLE); });
}
function mountMap(){
  var slot=document.getElementById('mapslot'); if(!slot) return;
  if(MLFAIL){ slot.innerHTML='<div class="empty" style="margin:20px">'+t('map_fail')+'</div>'; return; }
  if(!window.maplibregl) return loadML(mountMap);
  if(!ML){ if(!MLDIV) createMap(); else document.getElementById('mapslot').appendChild(MLDIV); return; }
  closePop(); slot.appendChild(MLDIV); ML.resize();
  if(MLREADY){ try{ ML.getSource('venues').setData(venueGeo()); }catch(e){} markSel(); }
  if(MLWANT&&MLREADY){ var w=MLWANT; MLWANT=null; flyToVenue(w); }
}
window.__rsMap=function(){ return ML; }; // debug/test hook
/* Own position on the map (like Google Maps): start zoomed in on the user when location is already allowed.
   Without permission nothing is asked on open; only the button asks. Position stays in the browser, never saved or sent. */
var MLTOUCHED=false;
function showMe(lon,lat){
  if(!ML) return;
  if(!MLREADY){ ML.once('load',function(){ showMe(lon,lat); }); return; } /* style not ready yet: draw the dot after load */
  var d={type:'Feature',geometry:{type:'Point',coordinates:[lon,lat]},properties:{}};
  var src=ML.getSource('me');
  if(src){ src.setData(d); return; }
  ML.addSource('me',{type:'geojson',data:d});
  ML.addLayer({id:'me-halo',type:'circle',source:'me',paint:{'circle-radius':18,'circle-color':'rgba(61,139,255,.22)'}});
  ML.addLayer({id:'me-dot',type:'circle',source:'me',paint:{'circle-radius':7,'circle-color':'#3d8bff','circle-stroke-color':'#efece6','circle-stroke-width':2.5}});
}
function inMapBox(lon,lat){ return lon>1.5&&lon<19.5&&lat>45&&lat<57; }
function mapLocate(manual){
  if(!navigator.geolocation){ if(manual) toast(t('loc_none')); return; }
  var get=function(){ navigator.geolocation.getCurrentPosition(function(pos){
      if(!ML) return;
      var lon=pos.coords.longitude, lat=pos.coords.latitude;
      if(!inMapBox(lon,lat)){ if(manual) toast(t('loc_fail')); return; }
      showMe(lon,lat);
      if(manual){ S.mapSel=null; closePop(); markSel(); var cam={center:[lon,lat],zoom:Math.max(ML.getZoom(),14)}; if(MLREADY) ML.flyTo(Object.assign({speed:1.8},cam)); else ML.jumpTo(cam); }
      else if(!MLTOUCHED&&!MLWANT&&!S.mapSel) ML.jumpTo({center:[lon,lat],zoom:14});
    },function(err){ if(manual) toast(err&&err.code===1?t('loc_denied'):t('loc_fail')); },
    {enableHighAccuracy:true,timeout:manual?15000:8000,maximumAge:manual?30000:300000}); };
  if(manual) return get();
  if(navigator.permissions&&navigator.permissions.query)
    navigator.permissions.query({name:'geolocation'}).then(function(st){ if(st.state==='granted') get(); }).catch(function(){});
}
function markSel(){ if(ML&&MLREADY){ try{ ML.setFilter('pt-sel',['==',['get','id'],S.mapSel||-1]); }catch(e){} } }
function flyToVenue(id){
  var v=venue(id); if(!v) return;
  if(!ML||!MLREADY){ MLWANT=id; return; }
  ML.flyTo({center:[v.lon,v.lat],zoom:Math.max(ML.getZoom(),13.5),speed:1.6,offset:[0,110]});
  ML.once('moveend',function(){ showPopup(id,true); });
}
function selectVenue(id,center){
  S.mapSel=id; markSel();
  if(center) flyToVenue(id); else showPopup(id,true);
}
function focusVenueFromHash(id){ S.mapSel=id; MLWANT=id; }

/* ---------- Router ---------- */
/* ---------- Instagram-Aufbau: Feed, Entdecken, Neu, Crew, Profil ----------
   Unten 5 Tabs wie bei Instagram. Mitteilungen und Chats oben rechts im Kopf.
   Beispiel-Beiträge gibt es nur in der Vorschau (/dev/ oder lokal) und sind als „Beispiel“ markiert, nie live und nie in der Datenbank. */
function isPreview(){ return /\/dev\//.test(location.pathname)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname); }
var DEMO_POSTS=[
  {id:'d1',name:'Beispiel-Kollektiv',de:['Timetable ist raus','So kann ein Beitrag von Veranstaltern aussehen: Timetable, Lineup oder Infos zum Einlass. Alles hier ist ein Beispiel.'],en:['Timetable is out','This is how a post from an organizer can look: timetable, line-up or door info. Everything here is an example.']},
  {id:'d2',name:'Beispiel-Club',de:['Einlass ab 23 Uhr','Kurzer Hinweis an alle: Garderobe nur mit Bargeld, Awareness-Team am Eingang. (Beispiel)'],en:['Doors at 11 pm','Quick note: cloakroom is cash only, awareness team at the entrance. (Example)']},
  {id:'d3',name:'Beispiel-Eventreihe',de:['Wer sucht noch Leute?','Schreib im Crew-Chat vom Event, wer mitkommen will. So finden sich Leute schon vorher. (Beispiel)'],en:['Still looking for people?','Post in the event crew chat who wants to join. People find each other before the night. (Example)']}
];
var FEEDN=12, EXN=30;
function feedCity(){ return S.homeCity!==null?S.homeCity:((S.me&&S.me.city)||''); }
function inFeedCity(e){ var c=feedCity(), v=venue(e.v); return !c||(v&&v.city===c); }
function evScore(e){ return (has(S.going,e.id)?1000:0)+friendsAt(e.id).length*100+(S.user&&forYou(e)?50:0)+(S.counts[e.id]||0)*3+(CREWN[e.id]&&CREWN[e.id].c||0)*2-e.off; }
/* Story-Leiste: Events der nächsten 7 Tage. Roter Ring = du oder deine Leute gehen hin. */
function storyRowHTML(){
  var evs=sortedEvents().filter(function(e){ return upcoming(e)&&e.off>=0&&e.off<=7&&inFeedCity(e); })
    .sort(function(a,b){ return evScore(b)-evScore(a)||a.off-b.off; }).slice(0,15);
  if(!evs.length) return '';
  return '<div class="stories" role="list" aria-label="'+esc(t('feed_stories'))+'">'+evs.map(function(e){
    var d=dayOf(e.off), hot=has(S.going,e.id)||friendsAt(e.id).length>0, lbl=e.off===0?t('chat_today'):fmtDow(d)+' '+d.getDate()+'.';
    var face=e.img?'<img src="'+esc(e.img)+'" alt="" loading="lazy" decoding="async">':'<span class="sdate"><b>'+d.getDate()+'</b><small>'+esc(fmtMonth(d))+'</small></span>';
    return '<a role="listitem" class="story'+(hot?' hot':'')+'" href="#event-'+e.id+'" aria-label="'+esc(e.title+', '+fmtLong(d))+'"><span class="sring">'+face+'</span><span class="sn">'+esc(e.title)+'</span><span class="sd">'+esc(lbl)+'</span></a>';
  }).join('')+'</div>';
}
function posterHTML(e){ var d=dayOf(e.off), v=venue(e.v);
  return '<div class="poster" style="--h:'+hue(e.title)+'"><span class="pd">'+esc(fmtDow(d).toUpperCase())+' '+d.getDate()+' '+MON[d.getMonth()]+'</span><strong>'+esc(e.title)+'</strong><span class="pv">'+esc(v?v.name:'')+'</span></div>'; }
var IG={
  heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg>',
  chat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.3 7.6L3.5 20.5l1.4-4.5A8.5 8.5 0 1 1 20.5 11.5z"/></svg>',
  send:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></svg>',
  save:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg>',
  dots:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></svg>',
  menu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  grid:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/></svg>'
};
function feedEvHTML(e){
  var v=venue(e.v), d=dayOf(e.off), go=has(S.going,e.id), sv=has(S.saved,e.id), n=S.counts[e.id]||0, fr=friendsAt(e.id), o=orgsOf(e.id)[0];
  var who=o?o.name:(v?v.name:''), sub=(v?v.name+' · '+cityCC(v.city).city:'');
  var head='<div class="phead"><a class="pwho" href="'+(o?'#org-'+esc(o.slug):(v?'#club-'+v.id:'#event-'+e.id))+'">'+av(who,34)+'<span><strong>'+esc(who)+'</strong><em>'+esc(sub)+'</em></span></a>'+(isNew(e)&&forYou(e)?'<span class="newb">'+t('new_badge')+'</span>':'')+'</div>';
  var media='<a class="pmedia'+(e.img?'':' sq')+'" href="#event-'+e.id+'" aria-label="'+esc(e.title)+'">'+(e.img?'<img src="'+esc(e.img)+'" alt="" loading="lazy" decoding="async">':posterHTML(e))+'</a>';
  var acts='<div class="pacts"><button type="button" class="pa'+(go?' on':'')+'" data-act="go" data-id="'+e.id+'" aria-pressed="'+go+'" aria-label="'+esc(go?t('going'):t('go'))+'">'+IG.heart+'</button>'+
    '<button type="button" class="pa" data-act="joingrp" data-id="'+e.id+'" aria-label="'+esc(t('feed_crewchat'))+'">'+IG.chat+'</button>'+
    '<button type="button" class="pa" data-act="share" data-id="'+e.id+'" aria-label="'+esc(t('share'))+'">'+IG.send+'</button>'+
    '<button type="button" class="pa sv'+(sv?' on':'')+'" data-act="save" data-id="'+e.id+'" aria-pressed="'+sv+'" aria-label="'+esc(t('saved_ev'))+'">'+IG.save+'</button></div>';
  var social=fr.length?t('fr_n',{n:fr.length})+(n>fr.length?' · '+t('going_n',{n:n}):''):(n?t('going_n',{n:n}):'');
  var cap='<div class="pcap">'+(social?'<p class="psoc">'+esc(social)+'</p>':'')+'<p><a href="#event-'+e.id+'"><b>'+esc(e.title)+'</b></a> '+esc(fmtShort(d))+(e.time?' · '+esc(e.time):'')+tixTag(e)+'</p>'+
    (e.genres.length?'<p class="pgen">'+esc(e.genres.map(function(g){ return '#'+g.replace(/\s+/g,''); }).join(' '))+'</p>':'')+'</div>';
  return '<article class="post">'+head+media+acts+cap+'</article>';
}
function feedPostHTML(p,demo){
  var a=demo?{display_name:p.name}:(p.profiles||{}), title=demo?p[S.lang][0]:p.title, body=demo?p[S.lang][1]:p.body;
  var who=a.display_name||'Rave Strngrs';
  return '<article class="post txt">'+
    '<div class="phead"><'+(a.handle?'a class="pwho" href="#u-'+esc(a.handle)+'"':'span class="pwho"')+'>'+av(demo?who:(a.avatar_url?a:who),34)+'<span><strong>'+esc(who)+(a.verified?VB:'')+'</strong><em>'+(demo?'':esc(relTime(p.created_at)))+'</em></span></'+(a.handle?'a':'span')+'>'+
    (demo?'<span class="tag hot">'+t('feed_demo')+'</span>':'')+'</div>'+
    '<div class="ptext" style="--h:'+hue(title)+'"><strong>'+esc(title)+'</strong></div>'+
    '<div class="pcap">'+(body?'<p><b>'+esc(who)+'</b> '+esc(body)+'</p>':'')+
    (!demo&&safeUrl(p.link)?'<p><a class="link" href="'+esc(p.link)+'" target="_blank" rel="noopener nofollow">'+esc(host(p.link))+' ↗</a></p>':'')+'</div></article>';
}
function viewFeed(){
  if(cache.home===null) loadHome();
  var city=feedCity(), cities={};
  EVENTS.forEach(function(e){ var v=venue(e.v); if(v&&upcoming(e)) cities[v.city]=(cities[v.city]||0)+1; });
  var top=Object.keys(cities).sort(function(a,b){ return cities[b]-cities[a]; }).slice(0,6);
  if(city&&top.indexOf(city)<0) top.unshift(city);
  var chips='<div class="chips fcity"><button type="button" class="chip" data-act="locate" aria-label="'+esc(t('loc_btn'))+'">📍</button><button type="button" class="chip" data-act="homecity" data-id="" aria-pressed="'+(city==='')+'">'+t('home_all')+'</button>'+
    top.map(function(c){ return '<button type="button" class="chip" data-act="homecity" data-id="'+esc(c)+'" aria-pressed="'+(city===c)+'">'+esc(c)+'</button>'; }).join('')+'</div>';
  var evs=sortedEvents().filter(function(e){ return upcoming(e)&&inFeedCity(e); });
  /* Zuerst was dich betrifft (du/deine Leute/für dich), dann nach Datum */
  var mine=evs.filter(function(e){ return evScore(e)>=50; }).sort(function(a,b){ return evScore(b)-evScore(a); }), seen={};
  mine.forEach(function(e){ seen[e.id]=1; });
  var list=mine.concat(evs.filter(function(e){ return !seen[e.id]; }));
  var h=cache.home, posts=(h&&h!=='loading')?h.posts.map(function(p){ return feedPostHTML(p,false); }):[];
  if(isPreview()) posts=posts.concat(DEMO_POSTS.map(function(p){ return feedPostHTML(p,true); }));
  var items=[], pi=0;
  list.slice(0,FEEDN).forEach(function(e,i){ items.push(feedEvHTML(e)); if(i%3===1&&pi<posts.length) items.push(posts[pi++]); });
  while(pi<posts.length&&items.length<FEEDN+posts.length) items.push(posts[pi++]);
  var more=list.length>FEEDN?'<div class="fmore"><button type="button" class="btn" data-act="feedmore">'+t('feed_more')+'</button></div>':
    '<div class="fend"><p>'+t('feed_end')+'</p><a class="btn small" href="#explore">'+t('nav_explore')+' →</a></div>';
  var heads=(h&&h!=='loading')?headlinesFor(h):[];
  var news=heads.length?'<div class="sec fnews"><h2>'+t('home_ticker')+'</h2><div class="people">'+heads.slice(0,5).map(function(x){ return '<a class="person" href="'+esc(x.url)+'" target="_blank" rel="noopener nofollow"><div class="grow"><strong>'+esc(x.title)+'</strong><p>'+esc(x.source)+(x.published_at?' · '+esc(relTime(x.published_at)):'')+'</p></div><span aria-hidden="true">↗</span></a>'; }).join('')+'</div></div>':'';
  var needPick=S.homeCity===null&&!(S.me&&S.me.city);
  var picker=needPick&&top.length?'<div class="citypick"><p class="kicker">'+t('pick_kicker')+'</p><h2>'+t('pick_t')+'</h2><div class="cpgrid">'+
    top.map(function(c){ return '<button type="button" class="btn" data-act="homecity" data-id="'+esc(c)+'">'+esc(c)+'<em>'+cities[c]+'</em></button>'; }).join('')+
    '<button type="button" class="btn" data-act="homecity" data-id="">'+t('pick_all')+'</button></div></div>':'';
  var demoNote=isPreview()?'<p class="sub fdemo">'+t('feed_demo_note')+'</p>':'';
  return '<div class="feed">'+storyRowHTML()+chips+picker+installHTML()+demoNote+
    (items.length?items.join(''):emptyBox(t('home_weekend_none')))+more+news+'</div>';
}
/* Entdecken: Suche oben, darunter Bereiche und ein Kachel-Raster wie bei Instagram */
function exploreBar(cur){
  return '<nav class="exbar" aria-label="'+esc(t('nav_explore'))+'">'+[['explore','ex_all'],['events','nav_events'],['map','nav_map'],['orgs','ex_clubs'],['artists','nav_artists']].map(function(x){
    return '<a class="chip" href="#'+x[0]+'"'+(cur===x[0]?' aria-current="page" aria-pressed="true"':' aria-pressed="false"')+'>'+t(x[1])+'</a>'; }).join('')+'</nav>';
}
function exResHTML(){
  var q=normQ((S.exq||'').trim()); if(q.length<2) return '<p class="sub">'+t('rv_min')+'</p>';
  var evs=sortedEvents().filter(function(e){ var v=venue(e.v); return upcoming(e)&&normQ(e.title+' '+(v?v.name+' '+v.city:'')+' '+(e.lineup||[]).join(' ')).indexOf(q)>=0; }).slice(0,8);
  var vs=VENUES.filter(function(v){ return normQ(v.name+' '+v.city).indexOf(q)>=0; }).slice(0,5);
  var os=ORGS.filter(function(o){ return normQ(o.name).indexOf(q)>=0; }).slice(0,5);
  var out='';
  if(evs.length) out+='<div class="sec"><h2>'+t('nav_events')+'</h2><div class="list" style="margin-top:0">'+evs.map(eventCard).join('')+'</div></div>';
  if(vs.length||os.length) out+='<div class="sec"><h2>'+t('ex_clubs')+'</h2><div class="people">'+
    vs.map(function(v){ return '<a class="person" href="#club-'+v.id+'">'+av(v.name,40)+'<div class="grow"><strong>'+esc(v.name)+'</strong><p>'+esc(v.city)+'</p></div></a>'; }).join('')+
    os.map(function(o){ return '<a class="person" href="#org-'+esc(o.slug)+'">'+av(o.name,40)+'<div class="grow"><strong>'+esc(o.name)+'</strong><p>'+esc(t('org_'+o.kind)||'')+'</p></div></a>'; }).join('')+'</div></div>';
  if(S.user) out+='<div class="sec"><h2>'+t('ex_people')+'</h2><div id="ex-ppl">'+loadingBox()+'</div></div>';
  out+='<p class="sub"><a class="link" href="#artists">'+t('nav_artists')+' →</a></p>';
  return out||emptyBox(t('ex_nohit'));
}
function paintExRes(){ var r=document.getElementById('ex-res'); if(!r) return; r.innerHTML=exResHTML();
  if(S.user&&(S.exq||'').trim().length>=2) searchPeople(S.exq,function(list){ var p=document.getElementById('ex-ppl'); if(p) p.innerHTML=peopleResHTML(list,'');  }); }
function viewExplore(){
  var q=(S.exq||'').trim();
  var search='<div class="exsearch" role="search"><label class="sr" for="ex-q">'+t('ex_search')+'</label><input id="ex-q" type="search" autocomplete="off" enterkeyhint="search" placeholder="'+esc(t('ex_search'))+'" value="'+esc(S.exq||'')+'"></div>';
  if(q.length){ setTimeout(paintExRes,0); return search+exploreBar('explore')+'<div id="ex-res" aria-live="polite">'+loadingBox()+'</div>'; }
  var evs=sortedEvents().filter(function(e){ return upcoming(e)&&inFeedCity(e); });
  if(evs.length<9) evs=sortedEvents().filter(upcoming);
  var tiles=evs.slice(0,EXN).map(function(e,i){ var d=dayOf(e.off), big=i%10===3;
    return '<a class="tile'+(big?' big':'')+'" href="#event-'+e.id+'" aria-label="'+esc(e.title+', '+fmtShort(d))+'">'+(e.img?'<img src="'+esc(e.img)+'" alt="" loading="lazy" decoding="async">':posterHTML(e))+
      (has(S.going,e.id)?'<i class="tgo" aria-hidden="true">✓</i>':'')+'</a>'; }).join('');
  return search+exploreBar('explore')+(tiles?'<div class="grid3">'+tiles+'</div>':emptyBox(t('none_found')))+
    (evs.length>EXN?'<div class="fmore"><button type="button" class="btn" data-act="exmore">'+t('feed_more')+'</button></div>':'');
}
/* ➕ Neu: was man anlegen kann, als Liste wie das Erstellen-Menü bei Instagram */
function viewCreate(){
  var isAdmin=S.me&&S.me.role==='admin', canPost=isAdmin||(S.me&&S.me.role==='artist'&&S.me.verified);
  var row=function(href,ic,ti,d){ return '<a class="crrow" href="'+href+'"><span class="cric" aria-hidden="true">'+ic+'</span><span class="grow"><strong>'+t(ti)+'</strong><em>'+t(d)+'</em></span><span aria-hidden="true">›</span></a>'; };
  var form=canPost?'<div class="sec"><h2>'+t('cr_post')+'</h2><form class="form" data-form="post">'+
    '<div class="field"><label for="p-title">'+t('post_title')+'</label><input id="p-title" name="title" type="text" maxlength="140" required></div>'+
    '<div class="field"><label for="p-body">'+t('post_body')+'</label><textarea id="p-body" name="body" maxlength="4000"></textarea></div>'+
    '<div class="field"><label for="p-link">'+t('post_link')+'</label><input id="p-link" name="link" type="url" placeholder="https://"></div>'+
    '<div><button class="btn primary" type="submit">'+t('post_publish')+'</button></div></form></div>':'';
  return '<h1>'+t('cr_t')+'</h1><div class="crlist">'+
    row('#newmsg','👥','cr_crew','cr_crew_d')+
    row('#newgroup','💬','cr_group','cr_group_d')+
    row(canAddEvents()?'#new-event':'#promoter','📅','cr_event','cr_event_d')+
    '</div>'+form;
}
/* Crew: Leute finden, die zu den gleichen Events gehen (Prio 1: Connection) */
function viewCrew(){
  if(!S.user) return '<h1>'+t('nav_crew')+'</h1><p class="sub">'+t('crew_sub')+'</p><div class="empty">'+t('connect_login')+'<div class="row" style="justify-content:center;margin-top:12px"><a class="btn primary" href="#login" data-act="loginhere">'+t('to_login')+'</a></div></div>';
  ensureConnect(); if(cache.chats===null) loadChats();
  var ppl=crewPeople().filter(function(x){ return x.ev.length; });
  loadActivity(ppl.map(function(x){ return x.p.id; }));
  var sugg=ppl.length?'<div class="sec"><h2>'+t('crew_sugg')+'</h2><div class="chatl">'+ppl.map(function(x){
    var p=x.p, ev=x.ev.map(evt).filter(Boolean)[0];
    return '<div class="crow msr"><a class="cmain" href="#u-'+esc(p.handle||'')+'">'+avDot(p,48,p.id)+'<div class="grow"><strong>'+esc(p.display_name||('@'+p.handle))+'</strong>'+
      (ev?'<span class="cl">'+esc(t('m_goes_too',{e:ev.title}))+'</span>':'')+'</div></a>'+
      '<button type="button" class="btn small primary" data-act="dm" data-id="'+esc(p.id)+'"'+(ev&&!hasDm(p.id)?' data-t="'+esc(t('ice_ev',{e:ev.title}))+'"':'')+'>'+t('m_say_hi')+'</button></div>'; }).join('')+'</div></div>'
    :'<div class="card nextev empty-cta"><p>'+t('crew_none')+'</p><div class="row"><a class="btn primary" href="#explore">'+t('nav_explore')+'</a></div></div>';
  return '<h1>'+t('nav_crew')+'</h1><p class="sub">'+t('crew_sub')+'</p>'+crewRowIG()+sugg+
    '<div class="sec"><h2>'+t('crew_find')+'</h2>'+peopleSearchBox('rv-q','',S.rvQ||'')+'</div>';
}
/* Profil wie bei Instagram: Bild links, Zahlen rechts, Knöpfe, darunter Raster. ☰ oben rechts = Einstellungen */
var PRTAB='going';
function viewMeIG(){
  if(!S.user) return viewLogin();
  var m=S.me; if(!m) return loadingBox();
  var going=S.going.map(evt).filter(Boolean).sort(function(a,b){ return a.off-b.off; });
  var saved=S.saved.map(evt).filter(Boolean).sort(function(a,b){ return a.off-b.off; });
  var list=PRTAB==='saved'?saved:going;
  var tiles=list.map(function(e){ return '<a class="tile" href="#event-'+e.id+'" aria-label="'+esc(e.title)+'">'+(e.img?'<img src="'+esc(e.img)+'" alt="" loading="lazy" decoding="async">':posterHTML(e))+'</a>'; }).join('');
  var st=FSTATS[m.id]; fstatsHTML(m.id); st=FSTATS[m.id]||{a:'–',b:'–'};
  var head='<div class="prtop"><h1 class="prh">'+esc(m.handle)+(m.verified?VB:'')+'</h1>'+
    '<a class="ibtn2" href="#settings" aria-label="'+esc(t('settings'))+'">'+IG.menu+'</a></div>';
  var stats='<div class="prstats"><div><b>'+going.length+'</b><span>'+t('pr_events')+'</span></div><a href="#followers-'+esc(m.id)+'"><b>'+st.a+'</b><span>'+t('followers_l')+'</span></a><a href="#following-'+esc(m.id)+'"><b>'+st.b+'</b><span>'+t('following_l')+'</span></a></div>';
  var hero='<div class="prhero"><a href="#settings-profile" class="avlink" aria-label="'+esc(t(m.avatar_url?'av_change':'av_add'))+'">'+av(m,84)+(m.avatar_url?'':'<b class="avplus">+</b>')+'</a>'+stats+'</div>'+
    '<p class="prname"><b>'+esc(m.display_name)+'</b>'+(m.city?'<br><span>'+esc(m.city)+'</span>':'')+'</p>'+
    '<div class="prbtns"><a class="btn small" href="#settings-profile">'+t('edit_profile')+'</a><button type="button" class="btn small" data-act="invshare">'+t('pr_share')+'</button></div>';
  var tabs='<div class="prtabs" role="tablist"><button type="button" role="tab" data-act="prtab" data-id="going" aria-selected="'+(PRTAB==='going')+'">'+IG.grid+'<span>'+t('pr_going')+'</span></button>'+
    '<button type="button" role="tab" data-act="prtab" data-id="saved" aria-selected="'+(PRTAB==='saved')+'">'+IG.save+'<span>'+t('pr_saved')+'</span></button></div>';
  var more='<details class="more prmore"><summary>'+t('pr_more')+'</summary>'+
    (m.role==='admin'?'<div class="row" style="margin-top:12px"><a class="btn primary" href="#admin">'+t('admin_open')+'</a></div>':'')+
    inviteHTML()+
    '<div class="sec"><h2>'+t('tier_t')+'</h2><div class="card"><p><b style="color:var(--text)">'+esc(tierLine())+'</b></p><div class="row">'+(canAddEvents()?'<a class="btn primary" href="#new-event">+ '+t('add_event')+'</a>':'<a class="btn" href="#promoter">'+t('pro_t')+'</a>')+'</div></div></div><div class="row" style="margin-top:16px"><a class="btn" href="#me-all">'+t('pr_all')+' →</a></div></details>';
  return head+hero+toRateHTML()+tabs+(tiles?'<div class="grid3">'+tiles+'</div>':emptyBox(PRTAB==='saved'?t('none_yet'):t('crew_none')))+more;
}
var ICONS={
  home:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  explore:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
  create:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M12 8v8M8 12h8"/></svg>',
  crew:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c0-3.6 3-5.5 6.5-5.5s6.5 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.8"/><path d="M16.5 14.6c3 .2 5 1.9 5 4.9"/></svg>',
  me:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>',
  map:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>'
};
function route(){
  var h=decodeURIComponent((location.hash||'#home').slice(1));
  if(/(^|[#&])error_code=|^error=/.test(h)) return {tab:'me',html:viewLinkBad()};
  if(h==='new-event') return {tab:'create',html:viewNew()};
  if(h==='promoter') return {tab:'create',html:viewPromoter()};
  var i=h.indexOf('-'), name=i<0?h:h.slice(0,i), arg=i<0?'':h.slice(i+1);
  switch(name){
    case 'event': return {tab:'explore',html:viewEvent(parseInt(arg,10))};
    case 'map':
      if(arg){ if(S.mapHash!==h){ S.mapHash=h; focusVenueFromHash(+arg); } } else S.mapHash=null;
      return {tab:'explore',html:exploreBar('map')+viewMap(),map:true};
    case 'club': return {tab:'explore',html:viewClub(+arg)};
    case 'artists': return {tab:'explore',html:exploreBar('artists')+viewArtists()};
    case 'artist': return {tab:'explore',html:viewArtist(arg)};
    case 'u': return {tab:'crew',html:viewProfile(arg)};
    case 'orgs': return {tab:'explore',html:exploreBar('orgs')+viewOrgs()};
    case 'org': return {tab:'explore',html:viewOrg(arg)};
    case 'followers': return {tab:'me',html:viewFollowList(arg,true)};
    case 'following': return {tab:'me',html:viewFollowList(arg,false)};
    case 'connect': return {tab:'home',html:viewConnect()};
    case 'chats': return {tab:'home',html:viewChats()};
    case 'requests': return {tab:'home',html:viewRequests()};
    case 'archive': return {tab:'home',html:viewArchive()};
    case 'newmsg': return {tab:'crew',html:viewNewMsg()};
    case 'chatinfo': return {tab:'home',html:viewChatInfo(+arg)};
    case 'fwd': return {tab:'home',html:viewForward()};
    case 'newgroup': return {tab:'create',html:viewNewGroup()};
    case 'addgrp': return {tab:'home',html:viewAddGroup(+arg)};
    case 'chat': return {tab:'home',html:viewChat(+arg)};
    case 'sendev': return {tab:'home',html:viewSendEv(+arg)};
    case 'me': return {tab:'me',html:arg==='all'?viewMe():viewMeIG()};
    case 'inbox': return {tab:'home',html:viewInbox()};
    case 'settings': return {tab:'me',html:viewSettings(arg)};
    case 'login': return {tab:'me',html:viewLogin()};
    case 'newpw': return {tab:'me',html:viewNewPw()};
    case 'reset': return {tab:'me',html:viewReset()};
    case 'admin': return {tab:'me',html:viewAdmin()};
    case 'events': return {tab:'explore',html:exploreBar('events')+viewEvents()};
    case 'explore': return {tab:'explore',html:viewExplore()};
    case 'create': return {tab:'create',html:viewCreate()};
    case 'crew': return {tab:'crew',html:viewCrew()};
    default: return {tab:'home',html:viewFeed()};
  }
}
/* Datenschutz, Nutzungsbedingungen, Impressum: von jeder Seite mit einem Klick erreichbar */
function legalLinks(){ return '<nav class="legal" aria-label="'+esc(t('legal_t'))+'"><a href="legal/datenschutz.html" target="_blank" rel="noopener">'+t('privacy_p')+'</a><a href="legal/nutzungsbedingungen.html" target="_blank" rel="noopener">'+t('terms_p')+'</a><a href="legal/impressum.html" target="_blank" rel="noopener">'+t('imprint_p')+'</a></nav>'; }
var LASTH=null;
function render(scroll){
  document.documentElement.lang=S.lang;
  document.getElementById('banner').textContent=t('banner');
  updBar();
  VB=VB.replace(/aria-label="[^"]*"/,'aria-label="'+t('verified_a')+'"');
  document.getElementById('tabs').setAttribute('aria-label',t('nav_aria'));
  var langGrp=document.querySelector('.lang'); if(langGrp) langGrp.setAttribute('aria-label',t('lang_aria'));
  var langBtns=document.querySelectorAll('.lang button');
  for(var i=0;i<langBtns.length;i++) langBtns[i].setAttribute('aria-pressed',langBtns[i].getAttribute('data-id')===S.lang?'true':'false');
  var ae=document.activeElement, aid=ae&&ae.id, asel=null; try{ asel=ae&&ae.selectionStart; }catch(e){}
  var view=document.getElementById('view');
  if(S.loadErr){ view.innerHTML='<div class="empty">'+t('load_err')+'<div class="row" style="justify-content:center;margin-top:12px"><button type="button" class="btn primary" data-act="reload">'+t('retry')+'</button></div></div>'; return; }
  if(!S.ready){ view.innerHTML=loadingBox(); return; }
  var r=route();
  if(r.tab==='home'&&showWelcomeGate()) r={tab:'home',html:viewLogin(true)};
  document.body.classList.toggle('gated',r.html.indexOf('welcome gate')>=0);
  document.body.classList.toggle('chatpage',r.html.indexOf('<div class="chatwrap')===0);
  document.getElementById('tabs').innerHTML=[['home','nav_feed'],['explore','nav_explore'],['create','nav_create'],['crew','nav_crew'],['me','nav_me']].map(function(k){
    var ic=k[0]==='me'&&S.me&&S.me.avatar_url?'<span class="tav">'+av(S.me,26)+'</span>':ICONS[k[0]];
    return '<a href="#'+k[0]+'"'+(r.tab===k[0]?' aria-current="page"':'')+' aria-label="'+esc(t(k[1]))+'">'+ic+'<span>'+t(k[1])+'</span></a>'; }).join('');
  /* Gleiche Seite neu gezeichnet (Chat-Update, Menü auf): nicht wieder einblenden, sonst springen Sheet und Vollbild mit */
  var hk=location.hash; view.classList.toggle('same',hk===LASTH); LASTH=hk;
  view.innerHTML=r.html+'<footer>'+legalLinks()+t('footer')+'</footer>';
  updateBell();
  updateTabDot();
  /* Fokus in Such-/Chatfeldern über Neuzeichnen behalten */
  if(aid&&/^(msg-b|pk-q|rv-q|grp-name|dir-q|art-q|gif-q|cq|ci-q|set-q)$/.test(aid)){ var ne=document.getElementById(aid); if(ne){ ne.focus(); try{ if(asel!=null) ne.setSelectionRange(asel,asel); }catch(e){} } }
  if(r.map) mountMap();
  if(scroll) window.scrollTo(0,0);
  jumpRate();
}

/* ---------- Actions ---------- */
function toggleRow(table,eventId,list,extra){
  if(needLogin()) return;
  var on=has(list,eventId), uid=S.user.id;
  var p=on?data(sb.from(table).delete().eq('event_id',eventId).eq('profile_id',uid)):data(sb.from(table).insert(Object.assign({event_id:eventId,profile_id:uid},extra||{})));
  if(on) list.splice(list.indexOf(eventId),1); else list.push(eventId);
  if(table==='attendance'){ S.counts[eventId]=Math.max(0,(S.counts[eventId]||0)+(on?-1:1)); delete cache.att[eventId]; cache.connect=null; }
  render(false);
  p.catch(function(err){ if(on) list.push(eventId); else list.splice(list.indexOf(eventId),1); render(false); fail(err); });
}
function adminAct(p){ p.then(function(){ cache.admin=null; render(false); }).catch(fail); }
document.addEventListener('click',function(ev){
  var el=ev.target.closest('[data-act]'); if(!el) return;
  var act=el.getAttribute('data-act'), id=el.getAttribute('data-id');
  if(act==='alarm'){ toggleAlarm(+id); return; }
  if(act==='noteread'){ markNoteRead(+id); return; } /* Link öffnet trotzdem das Ziel */
  if(act==='readall'){ markAllRead(); return; }
  if(act==='vpick'){ vpickSet(id); return; }
  if(act==='react'){ if(chatCid()) toggleReact(chatCid(),+id,el.getAttribute('data-e')); return; }
  if(act==='reactpick'){ S.reactPick=S.reactPick===+id?null:+id; render(false); var pb=document.querySelector('.rpick button'); if(pb) pb.focus(); return; }
  if(act==='ice'){ var mi=document.getElementById('msg-b'); if(mi){ mi.value=el.getAttribute('data-t'); mi.focus(); if(chatCid()){ S.draft=S.draft||{}; S.draft[chatCid()]=mi.value; } } return; }
  if(act==='pick'){ S.pick=S.pick||{ids:[],names:{}}; var pi=S.pick.ids.indexOf(id); if(pi>=0) S.pick.ids.splice(pi,1); else if(S.pick.ids.length<31){ S.pick.ids.push(id); S.pick.names[id]=el.getAttribute('data-n'); } render(false); return; }
  if(act==='grpcreate'){ var gn=(S.grpName||'').trim(), ge=document.getElementById('grp-err'); if(!gn||!S.pick||!S.pick.ids.length){ if(ge) ge.textContent=t('grp_need'); return; }
    el.disabled=true; sb.rpc('create_group',{p_title:gn.slice(0,60),p_members:S.pick.ids}).then(function(r){ el.disabled=false; if(r.error) throw r.error; S.pick=null; S.pkQ=''; S.grpName=''; cache.chats=null; location.hash='#chat-'+r.data; }).catch(function(err){ el.disabled=false; rpcErr(err); }); return; }
  if(act==='grpadd'){ if(!S.pick||!S.pick.ids.length) return; el.disabled=true; sb.rpc('add_to_group',{p_conv:+id,p_members:S.pick.ids}).then(function(r){ el.disabled=false; if(r.error) throw r.error; toast(t('grp_added',{n:+r.data||0})); S.pick=null; S.pkQ=''; delete cache.chat[+id]; cache.chats=null; location.hash='#chat-'+id; }).catch(function(err){ el.disabled=false; rpcErr(err); }); return; }
  if(act==='grprename'){ var nn=window.prompt(t('grp_rename_q')); if(!nn||!nn.trim()) return; sb.rpc('rename_group',{p_conv:+id,p_title:nn.trim().slice(0,60)}).then(function(r){ if(r.error) throw r.error; cache.chats=null; loadChats(); }).catch(rpcErr); return; }
  if(act==='retry'){ /* nur Fehlgeschlagenes zurücksetzen, die View lädt es dann neu */
    ['artists','connect','subs'].forEach(function(k){ if(cache[k]==='error') cache[k]=null; });
    if(ART==='error') ART=null;
    ['profile','crew','rides','chat'].forEach(function(k){ for(var x in cache[k]){ if(cache[k][x]==='error') delete cache[k][x]; } });
    render(false); return; }
  if(act==='sendheart'){ sendMsg(+id,'❤️'); return; }
  if(act==='tray'){ var tt=el.getAttribute('data-t')||null; S.tray=S.tray===tt?null:tt; if(S.tray==='gif'&&GIFS.items===null) gifSearch(''); if(S.tray==='gif'){ try{ localStorage.setItem('rs-gif-ok','1'); }catch(e){ S.gifOk=true; } }
    var atE=chatAtEnd(); render(false); if(atE) chatToEnd(); var q=document.getElementById(S.tray==='gif'?'gif-q':S.tray?'tray':'msg-b'); if(q&&S.tray!=='stk') q.focus(); return; }
  if(act==='sendstk'){ if(chatCid()&&STICKERS.indexOf(id)>=0){ S.tray=null; sendMsg(chatCid(),'[[sticker:'+id+']]'); } return; }
  if(act==='sendgif'){ if(chatCid()&&/^[A-Za-z0-9]{4,40}$/.test(id||'')){ S.tray=null; sendMsg(chatCid(),'[[gif:'+id+']]'); } return; }
  if(act==='gifok'){ try{ localStorage.setItem('rs-gif-ok','1'); }catch(e){ S.gifOk=true; } render(false); return; }
  if(act==='dirtab'){ S.dir={tab:id,q:'',cc:'',city:'',kind:''}; render(false); return; }
  if(act==='dirjump'){ ev.preventDefault(); var dl=document.getElementById('dl-'+id); if(dl) dl.scrollIntoView({behavior:'smooth',block:'start'}); return; }
  if(act==='artsave'){ var as=artSaved(), ai=as.indexOf(id); if(ai>=0) as.splice(ai,1); else as.push(id); lsSet('rs-artsave',JSON.stringify(as)); buzz(); render(false); return; }
  if(act==='artsavedf'){ S.art.saved=!S.art.saved; render(false); return; }
  if(act==='orgfollow'){ if(needLogin()) return; var oid=+id, on2=has(S.orgFollow,oid); buzz();
    if(on2) S.orgFollow.splice(S.orgFollow.indexOf(oid),1); else { S.orgFollow.push(oid); toast(t('org_follow_toast')); } render(false);
    data(on2?sb.from('organizer_follows').delete().eq('profile_id',S.user.id).eq('organizer_id',oid):sb.from('organizer_follows').insert({profile_id:S.user.id,organizer_id:oid})).catch(fail); return; }
  if(act==='feedmore'){ FEEDN+=12; render(false); return; }
  if(act==='exmore'){ EXN+=30; render(false); return; }
  if(act==='prtab'){ PRTAB=id==='saved'?'saved':'going'; render(false); return; }
  if(act==='locate'){ locateCity(); return; }
  if(act==='joingrp'){ if(needLogin()) return; data(sb.rpc('join_event_chat',{p_event:+id})).then(function(cid){ cache.chats=null; location.hash='#chat-'+cid; }).catch(fail); return; }
  if(act==='leavegrp'){ data(sb.rpc('leave_chat',{p_conv:+id})).then(function(){ cache.chats=null; location.hash='#chats'; }).catch(fail); return; }
  if(act==='sendto'){ var evid=+el.getAttribute('data-ev'); data(sb.from('messages').insert({conversation_id:+id,sender:S.user.id,body:'[[event:'+evid+']]'})).then(function(){ toast(t('sent_ok')); cache.chat[+id]=undefined; location.hash='#chat-'+id; }).catch(fail); return; }
  if(act==='invshare'){ var il=inviteLink(); if(navigator.share) navigator.share({text:t('invite_msg'),url:il}).catch(function(){}); else copyText(il); return; }
  if(act==='invcopy'){ copyText(inviteLink()); return; }
  if(act==='invqr'){ showQr(); return; }
  if(act==='setting'){ saveSetting(id, !!el.checked); return; }
  if(act==='avdel'){ removeAvatar(); return; }
  if(act==='unblock'){ data(sb.from('blocks').delete().eq('blocker',S.user.id).eq('blocked',id)).then(function(){ BLOCKS=null; render(false); }).catch(fail); return; }
  if(act==='lang'){ S.lang=id; try{ localStorage.setItem('rs-lang',id); }catch(e){} render(false); }
  else if(act==='genre'){ S.genre=id; render(false); }
  else if(act==='type'){ S.type=id; render(false); }
  else if(act==='share'){ var sm=shareMsg(evt(+id),'share');
    if(navigator.share) navigator.share({title:sm.title,text:sm.text,url:sm.url}).catch(function(){});
    else copyText(sm.url); }
  else if(act==='copylink'){ copyText(shareMsg(evt(+id),'link').url); }
  else if(act==='homecity'){ setCity(id); lsSet('rs-city-manual','1'); render(false); }
  else if(act==='onlyev'){ S.onlyEvents=!S.onlyEvents; render(false); }
  else if(act==='checkin'){
    if(needLogin()) return;
    if(!navigator.geolocation){ toast(t('ci_denied')); return; }
    toast(t('ci_busy'));
    var cev=evt(+id), cv=cev?venue(cev.v):null;
    navigator.geolocation.getCurrentPosition(function(pos){
      /* Vorab-Prüfung im Browser; der Server prüft den Abstand noch einmal selbst (DB 030). Die Position wird dort nur verglichen, nie gespeichert. */
      if(!cv||cv.lat==null){ toast(t('ci_err')); return; }
      if(distM(pos.coords.latitude,pos.coords.longitude,cv.lat,cv.lon)>400){ toast(t('ci_far')); return; }
      sb.rpc('check_in',{p_event:+id,p_lat:pos.coords.latitude,p_lon:pos.coords.longitude}).then(function(r){
        if(r.error){ toast(t('ci_err')); return; }
        if(r.data==='ok'){ if(!has(S.checkins,+id)) S.checkins.push(+id); if(!has(S.going,+id)) S.going.push(+id); buzz(); toast(t('ci_ok')); render(false); }
        else toast(t(r.data==='too_far'?'ci_far':r.data==='not_now'?'ci_notnow':'ci_err'));
      });
    },function(){ toast(t('ci_denied')); },{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
  }
  else if(act==='go'){ if(S.user) buzz(); cache.connect=null; /* Connect zeigt danach die neuen Leute */ toggleRow('attendance',+id,S.going,{visible:setOn('going_visible')}); if(S.user) S.attRows=S.attRows.filter(function(a){ return !(a.event_id===+id&&a.profile_id===S.user.id); }).concat(has(S.going,+id)?[{event_id:+id,profile_id:S.user.id}]:[]); }
  else if(act==='follow'){ if(needLogin()) return; buzz(); var fp=followsP(id), hk=el.getAttribute('data-h'); delete FSTATS[id]; FLIST={};
    var pq=fp?data(sb.from('follows').delete().eq('follower',S.user.id).eq('artist',id)):data(sb.from('follows').insert({follower:S.user.id,artist:id}));
    if(fp) S.follow=S.follow.filter(function(x){ return x.id!==id; }); else { var cp=cache.profile[String(hk).toLowerCase()], pr=el.closest('.person'), im=pr&&pr.querySelector('img'); S.follow.push({id:id,handle:hk,display_name:cp&&cp.display_name||el.getAttribute('data-n')||hk,verified:cp&&cp.verified,role:cp&&cp.role,avatar_url:cp&&cp.avatar_url||(im&&im.getAttribute('src'))||null}); }
    render(false); pq.catch(function(err){ loadMine().then(function(){ render(false); }); fail(err); }); }
  else if(act==='vfollow'){ if(needLogin()) return; buzz(); var vid2=+id, on2=has(S.vfollow,vid2);
    var vq=on2?data(sb.from('venue_follows').delete().eq('profile_id',S.user.id).eq('venue_id',vid2)):data(sb.from('venue_follows').insert({profile_id:S.user.id,venue_id:vid2}));
    if(on2) S.vfollow.splice(S.vfollow.indexOf(vid2),1); else S.vfollow.push(vid2);
    render(false); vq.catch(function(err){ loadMine().then(function(){ render(false); }); fail(err); }); }
  else if(act==='loginhere'){ try{ sessionStorage.setItem('rs-after',location.hash); }catch(e){} }
  else if(act==='save'){ if(S.user){ buzz(); if(has(S.saved,+id)&&has(S.alarms,+id)) S.alarms.splice(S.alarms.indexOf(+id),1); } toggleRow('bookmarks',+id,S.saved); }
  else if(act==='skipwelcome'){ lsSet('rs-welcome','1'); render(true); }
  else if(act==='authtab'){ S.authTab=id; S.authErr=''; S.authMsg=''; render(false); }
  else if(act==='forgot'){ S.resetMail=((document.getElementById('a-mail')||{}).value||'').trim(); S.resetErr=''; location.hash='#reset'; }
  else if(act==='delacct'){
    var w=window.prompt(t('del_q')); if(w===null||w.trim().toUpperCase()!==t('del_word')) return;
    /* Profilbild zuerst löschen (public bucket, DSGVO Art. 17), Fehler ignorieren */
    sb.storage.from('avatars').remove([S.user.id+'/avatar.jpg']).catch(function(){})
      .then(function(){ return sb.rpc('delete_my_account'); })
      .then(function(r){ if(r.error) throw r.error; return sb.auth.signOut(); })
      .then(function(){ lsSet('rs-ref',null); resetCaches(); toast(t('del_done')); location.hash='#home'; }).catch(fail);
  }
  else if(act==='install'){ if(INSTALL_EVT){ INSTALL_EVT.prompt(); INSTALL_EVT.userChoice.then(function(){ INSTALL_EVT=null; render(false); }); } }
  else if(act==='instx'){ lsSet('rs-inst','later'); render(false); }
  else if(act==='logout'){ sb.auth.signOut().then(function(){ location.hash='#home'; }); }
  else if(act==='logout2'){ if(window.confirm(t('logout_q'))) sb.auth.signOut().then(function(){ SETQ=''; location.hash='#home'; }); }
  else if(act==='export') exportData();
  else if(act==='dm'){
    if(needLogin()) return;
    var hiT=el.getAttribute('data-t');
    sb.rpc('start_chat',{other:id}).then(function(r){ if(r.error) throw r.error; cache.chats=null;
      if(hiT){ S.draft=S.draft||{}; if(!S.draft[r.data]) S.draft[r.data]=hiT; } location.hash='#chat-'+r.data; })
      .catch(rpcErr);
  }
  else if(act==='ridedel'){ var rev=+el.getAttribute('data-ev');
    data(sb.from('rides').delete().eq('id',+id)).then(function(){ delete cache.rides[rev]; render(false); }).catch(fail);
  }
  else if(act==='crewdel'){ var cev=+el.getAttribute('data-ev');
    data(sb.from('crew_posts').delete().eq('id',+id)).then(function(){ delete cache.crew[cev]; render(false); }).catch(fail);
  }
  else if(act==='blockq'){
    if(!window.confirm(t('block_q',{n:el.getAttribute('data-name')||''}))) return;
    data(sb.from('blocks').insert({blocker:S.user.id,blocked:id})).then(function(){ toast(t('blocked')); resetCaches(); location.hash='#chats'; }).catch(fail);
  }
  else if(act==='block'){
    if(needLogin()) return;
    data(sb.from('blocks').insert({blocker:S.user.id,blocked:id})).then(function(){ toast(t('blocked')); resetCaches(); location.hash='#events'; }).catch(fail);
  }
  else if(act==='reload'){ location.reload(); }
  else if(act==='zin'){ if(ML) ML.zoomIn(); }
  else if(act==='zout'){ if(ML) ML.zoomOut(); }
  else if(act==='mylocate'){ mapLocate(true); }
  else if(act==='zfit'){ S.mapSel=null; closePop(); markSel(); if(ML) ML.fitBounds(DE_BOUNDS,{padding:20}); }
  
  else if(act==='mapvenue'){ var b=document.getElementById('mapbox'); if(b&&b.scrollIntoView) b.scrollIntoView({block:'center',behavior:'smooth'}); selectVenue(+id,true); }
  else if(act==='adm-approve'){ adminAct(data(sb.rpc('approve_artist',{req_id:+id}))); }
  else if(act==='adm-reject'){ adminAct(data(sb.from('artist_verifications').update({status:'rejected',reviewed_by:S.user.id,reviewed_at:new Date().toISOString()}).eq('id',+id))); }
  else if(act==='adm-publish'){ adminAct(data(sb.from('events').update({status:'published',review_state:'ok',reviewed_at:new Date().toISOString()}).eq('id',+id)).then(function(){ return loadBase(); })); }
  else if(act==='adm-cancel'){ adminAct(data(sb.from('events').update({status:'cancelled',review_state:'rejected',reviewed_at:new Date().toISOString()}).eq('id',+id)).then(function(){ return loadBase(); })); }
  else if(act==='adm-pro-ok'){ adminAct(data(sb.rpc('approve_promoter',{req_id:+id,p_months:+el.getAttribute('data-m')}))); }
  else if(act==='adm-pro-no'){ adminAct(data(sb.rpc('reject_promoter',{req_id:+id}))); }
  else if(act==='adm-pro-ext'){ if(el.getAttribute('data-m')==='0'&&!confirm(t('adm_end')+'?')) return; adminAct(data(sb.rpc('set_promoter_until',{p_profile:id,p_months:+el.getAttribute('data-m')}))); }
  else if(act==='adm-report'){ adminAct(data(sb.from('reports').update({status:'done'}).eq('id',+id))); }
});
document.addEventListener('change',function(ev){
  var sel=ev.target.getAttribute&&ev.target.getAttribute('data-sel');
  if(sel){ S[sel]=ev.target.value; render(false); }
  if(ev.target.id==='cp-other'&&ev.target.value){ setCity(ev.target.value); render(false); }
  if(ev.target.id==='dir-cc'){ S.dir.cc=ev.target.value; S.dir.city=''; render(false); }
  if(ev.target.id==='dir-city'){ S.dir.city=ev.target.value; render(false); }
  if(ev.target.id==='dir-kind'){ S.dir.kind=ev.target.value; render(false); }
  if(ev.target.id==='art-g'){ S.art.g=ev.target.value; render(false); }
  if(ev.target.id==='art-cc'){ S.art.cc=ev.target.value; render(false); }
  if(ev.target.id==='av-file'&&ev.target.files&&ev.target.files[0]){ uploadAvatar(ev.target.files[0]); ev.target.value=''; }
  if((ev.target.id==='c-file'||ev.target.id==='c-cfile')&&ev.target.files&&ev.target.files[0]&&chatCid()){ sendImage(chatCid(),ev.target.files[0]); ev.target.value=''; }
  if(ev.target.getAttribute&&ev.target.getAttribute('data-act')==='c-swmute'){ setMine(+ev.target.getAttribute('data-id'),{muted_until:ev.target.checked?'2999-01-01T00:00:00Z':null}); }
  if(ev.target.getAttribute&&ev.target.getAttribute('data-act')==='c-swpin'){ setMine(+ev.target.getAttribute('data-id'),{pinned_at:ev.target.checked?new Date().toISOString():null}); }
});
document.addEventListener('input',function(ev){
  if(ev.target.id==='msg-b'&&chatCid()){ if(S.edit) S.edit.text=ev.target.value; else { S.draft=S.draft||{}; S.draft[chatCid()]=ev.target.value; } if(ev.target.value) sendTyping(false); else sendTyping(true); }
  if(ev.target.id==='cq'){ var wasQ=!!(S.cq||'').trim(); S.cq=ev.target.value; if(wasQ!==!!S.cq.trim()) render(false); else { clearTimeout(CQT); CQT=setTimeout(repaintSearch,220); } }
  if(ev.target.id==='ci-q'){ S.ciQ=ev.target.value; var cr=document.getElementById('ci-res'), cm=/^#chatinfo-(\d+)$/.exec(location.hash); if(cr&&cm) cr.innerHTML=chatFindHTML(+cm[1]); }
  if(ev.target.id==='grp-name') S.grpName=ev.target.value;
  if(ev.target.id==='gif-q'){ var gv=ev.target.value; clearTimeout(GIFT); GIFT=setTimeout(function(){ gifSearch(gv); },350); }
  if(ev.target.id==='pk-q'||ev.target.id==='rv-q') runPeopleSearch(ev.target);
  if(ev.target.id==='n-venue-q'){ document.getElementById('n-venue').value=''; vpickRender(ev.target); }
  if(ev.target.id==='f-q'){ S.q=ev.target.value; var l=document.getElementById('evlist'); if(l) l.innerHTML=eventsListHTML(); }
  if(ev.target.id==='dir-q'){ S.dir.q=ev.target.value; render(false); }
  if(ev.target.id==='ex-q'){ var hadQ=!!(S.exq||'').trim(); S.exq=ev.target.value; if(hadQ!==!!S.exq.trim()) render(false); else { clearTimeout(CQT); CQT=setTimeout(paintExRes,220); } }
  if(ev.target.id==='set-q'){ SETQ=ev.target.value; var sr=document.getElementById('set-res'); if(sr) sr.innerHTML=setSearchHTML(); }
  if(ev.target.id==='art-q'){ S.art.q=ev.target.value; render(false); }
});
/* Esc schließt (der Reihe nach) Vollbild, Menüs, Sticker-/GIF-Fach, Antworten/Bearbeiten */
document.addEventListener('keydown',function(ev){
  if(ev.key!=='Escape') return;
  if(S.lb){ S.lb=null; keepRender(); return; }
  if(S.mmenu||S.mreport||S.rowMenu){ S.mmenu=null; S.mreport=null; S.rowMenu=null; keepRender(); return; }
  if(!chatCid()) return;
  if(S.tray){ S.tray=null; } else if(S.reply||S.edit){ S.reply=null; S.edit=null; } else return;
  keepRender(); var mb=document.getElementById('msg-b'); if(mb) mb.focus();
});
/* Doppelklick/-tipp auf eine Nachricht = ❤️ (wie bei Instagram) */
document.addEventListener('dblclick',function(ev){
  var m=ev.target.closest&&ev.target.closest('.msg[data-mid]'); if(!m||ev.target.closest('a,button')||!chatCid()) return;
  var c=cache.chat[chatCid()], mid=+m.getAttribute('data-mid'); if(!mid||m.classList.contains('del')) return;
  var mine=c&&c.reac&&(c.reac[mid]||[]).filter(function(r){ return r.profile_id===S.user.id; })[0];
  if(!mine||mine.emoji!=='❤️') toggleReact(chatCid(),mid,'❤️');
});
/* Handy: nach rechts wischen = antworten, lange drücken = Menü (Nachricht oder Chat-Zeile). Rechtsklick am Rechner = Menü. */
var TCH=null;
document.addEventListener('touchstart',function(ev){
  var row=ev.target.closest&&ev.target.closest('.mrow[data-row],.crow[data-cid]'); if(!row||ev.touches.length>1||ev.target.closest('.reacts,.mquote,.vplay,input')) return;
  var p=ev.touches[0];
  TCH={row:row,x:p.clientX,y:p.clientY,dx:0,moved:false,fired:false};
  TCH.lp=setTimeout(function(){ if(!TCH||TCH.moved) return; TCH.fired=true; buzz();
    if(row.classList.contains('mrow')) openMsgMenu(row.getAttribute('data-row')); else openRowMenu(+row.getAttribute('data-cid')); },480);
},{passive:true});
document.addEventListener('touchmove',function(ev){
  if(!TCH) return; var p=ev.touches[0], dx=p.clientX-TCH.x, dy=p.clientY-TCH.y;
  if(Math.abs(dx)>8||Math.abs(dy)>8){ TCH.moved=true; clearTimeout(TCH.lp); }
  if(V36===true&&TCH.row.classList.contains('mrow')&&dx>0&&Math.abs(dx)>Math.abs(dy)*1.6){ TCH.dx=Math.min(dx,90); TCH.row.style.transform='translateX('+TCH.dx+'px)'; TCH.row.classList.toggle('swp',TCH.dx>60); }
},{passive:true});
function touchEnd(ev){
  if(!TCH) return; clearTimeout(TCH.lp); var r=TCH.row, dx=TCH.dx, fired=TCH.fired; TCH=null;
  r.style.transform=''; r.classList.remove('swp');
  if(fired&&ev.cancelable) ev.preventDefault();
  if(dx>60&&ev.type==='touchend'){ buzz(); setReply(r.getAttribute('data-row')); }
}
document.addEventListener('touchend',touchEnd,{passive:false});
document.addEventListener('touchcancel',touchEnd,{passive:false});
document.addEventListener('contextmenu',function(ev){
  var row=ev.target.closest&&ev.target.closest('.mrow[data-row],.crow[data-cid]'); if(!row||ev.target.closest('a.mlink,img.gifmsg')) return;
  ev.preventDefault();
  if(TCH&&TCH.fired) return;
  if(row.classList.contains('mrow')) openMsgMenu(row.getAttribute('data-row')); else openRowMenu(+row.getAttribute('data-cid'));
});
/* Klick auf Benachrichtigung (Service Worker) öffnet den Chat */
if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message',function(ev){ var h=ev.data&&ev.data.rsOpen; if(h&&/^#chat-\d+$/.test(h)) location.hash=h; });
/* Chat-Aktionen (c-*) */
document.addEventListener('click',function(ev){
  var el=ev.target.closest&&ev.target.closest('[data-act^="c-"]'); if(!el) return;
  var act=el.getAttribute('data-act'), id=el.getAttribute('data-id'), cid=chatCid(), c=cache.chat[cid];
  if(act==='c-swmute'||act==='c-swpin') return; /* Schalter: über change */
  if(act==='c-filter'){ S.chatF=id||''; render(false); return; }
  if(act==='c-rowmenu'){ openRowMenu(+id); return; }
  if(act==='c-sclose'){ S.rowMenu=null; S.mmenu=null; S.mreport=null; keepRender(); return; }
  if(act==='c-pin'){ setMine(+id,{pinned_at:new Date().toISOString()},t('m_pinned')); return; }
  if(act==='c-unpin'){ setMine(+id,{pinned_at:null}); return; }
  if(act==='c-mute'){ setMine(+id,{muted_until:'2999-01-01T00:00:00Z'},t('m_muted')); return; }
  if(act==='c-unmute'){ setMine(+id,{muted_until:null}); return; }
  if(act==='c-arch'){ setMine(+id,{archived_at:new Date().toISOString(),pinned_at:null},t('m_archived')); if(/^#chat(info)?-/.test(location.hash)) location.hash='#connect'; return; }
  if(act==='c-unarch'){ setMine(+id,{archived_at:null}); return; }
  if(act==='c-read'){ setMine(+id,{last_read_at:new Date().toISOString()}); return; }
  if(act==='c-delete'){ S.rowMenu=null; deleteChat(+id); return; }
  if(act==='c-accept'){ setMine(+id,{accepted_at:new Date().toISOString()}).then(function(){ var cc=cache.chat[+id]; if(cc&&typeof cc==='object') markRead(+id,cc.msgs,cc.mine,chatRow(+id)); }); return; }
  if(act==='c-notif'||act==='c-notif2'){ lsSet('rs-notif-ask','1'); if('Notification' in window) Notification.requestPermission().then(function(p){ if(p==='granted') toast(t('m_notif_ok')); else if(p==='denied') toast(t('m_notif_denied')); render(false); }); return; }
  if(act==='c-notifx'){ lsSet('rs-notif-ask','1'); render(false); return; }
  if(act==='c-back'){ ev.preventDefault(); if(history.length>1) history.back(); else location.hash='#home'; return; }
  if(act==='c-hintx'){ lsSet('rs-hint-chat','1'); render(false); return; }
  if(act==='c-jumpto'){ S.jump=+id; S.cq=''; setTimeout(function(){ jumpTo(+id); },400); return; } /* Link öffnet den Chat */
  if(act==='c-jump'){ jumpTo(+id); return; }
  if(act==='c-mmenu'){ openMsgMenu(id); return; }
  if(act==='c-reply'){ setReply(id); return; }
  if(act==='c-copy'){ var cm=findMsg(c,id); S.mmenu=null; keepRender(); if(cm) copyText(cm.body); return; }
  if(act==='c-fwd'){ S.fwd={cid:cid,mid:id,done:{}}; S.mmenu=null; location.hash='#fwd'; return; }
  if(act==='c-fwdto'){ forwardTo(+id,el); return; }
  if(act==='c-edit'){ var em=findMsg(c,id); if(!em) return; S.edit={cid:cid,id:em.id,text:em.body}; S.reply=null; S.mmenu=null; S.tray=null; keepRender();
    var ei=document.getElementById('msg-b'); if(ei){ ei.focus(); try{ ei.setSelectionRange(ei.value.length,ei.value.length); }catch(e){} } return; }
  if(act==='c-unsend'){ S.mmenu=null; if(!window.confirm(t('m_unsend_q'))){ keepRender(); return; }
    var um=findMsg(c,id); if(um){ um.deleted_at=new Date().toISOString(); c.sig=''; } keepRender();
    sb.rpc('unsend_message',{p_id:+id}).then(function(r){ if(r.error) throw r.error; if(r.data) sb.storage.from('chat-media').remove([r.data]).catch(noop); return loadChat(cid,true); })
      .catch(function(err){ loadChat(cid,true).catch(noop); fail(err); }); return; }
  if(act==='c-report'){ S.mmenu=null; S.mreport=id; keepRender(); focusSheet(); return; }
  if(act==='c-ctxx'){ S.reply=null; S.edit=null; keepRender(); var ci=document.getElementById('msg-b'); if(ci) ci.focus(); return; }
  if(act==='c-pick'){ var fi=document.getElementById('c-file'); if(fi) fi.click(); return; }
  if(act==='c-img'){ var im=findMsg(c,id)||findMsg(cache.chat[+((/^#chatinfo-(\d+)$/.exec(location.hash)||[])[1])],id); var iu=im&&(im.local||mediaUrl(im.media_path)); if(iu){ S.lb=iu; keepRender(); focusSheet(); } return; }
  if(act==='c-lbx'){ if(ev.target.tagName==='IMG') return; S.lb=null; keepRender(); return; }
  if(act==='c-play'){ playVoice(id); return; }
  if(act==='c-rec'){ if(cid) startRec(cid); return; }
  if(act==='c-cam'){ var cf=document.getElementById('c-cfile'); if(cf) cf.click(); return; }
  if(act==='c-recsend'){ stopRec(true); return; }
  if(act==='c-reccancel'){ stopRec(false); return; }
  if(act==='c-sendev'){ if(cid){ S.tray=null; sendMsg(cid,'[[event:'+(+id)+']]'); } return; }
});
document.addEventListener('keydown',function(ev){
  if(ev.key==='Escape'&&S.reactPick){ S.reactPick=null; render(false); return; }
  if(ev.target.id!=='n-venue-q') return;
  var list=document.getElementById('n-venue-list'); if(!list) return;
  if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ ev.preventDefault(); if(list.hidden) vpickRender(ev.target); vpickMove(ev.target,ev.key==='ArrowDown'?1:-1); }
  else if(ev.key==='Enter'&&!list.hidden){ ev.preventDefault(); var opts=list.querySelectorAll('[role=option]'), sel=list.querySelector('[aria-selected=true]')||(opts.length===1?opts[0]:null); if(sel) vpickSet(sel.getAttribute('data-id')); }
  else if(ev.key==='Escape'&&!list.hidden){ ev.preventDefault(); vpickClose(ev.target); }
});
/* Klick in die Trefferliste soll den Fokus im Suchfeld lassen; Fokus woanders hin schließt die Liste */
document.addEventListener('mousedown',function(ev){ if(ev.target.closest&&ev.target.closest('#n-venue-list')) ev.preventDefault(); });
document.addEventListener('focusout',function(ev){ if(ev.target.id==='n-venue-q') vpickClose(ev.target); });
document.addEventListener('submit',function(ev){
  var f=ev.target.closest('form[data-form]'); if(!f) return;
  ev.preventDefault();
  var kind=f.getAttribute('data-form'), fd=new FormData(f), btn=f.querySelector('button[type=submit]');
  function busy(on){ if(btn) btn.disabled=on; }
  if(kind==='login'||kind==='signup'){
    var email=String(fd.get('email')||'').trim(), pw=String(fd.get('password')||'');
    var errEl=document.getElementById('auth-err');
    if(kind==='signup'){
      var name=String(fd.get('name')||'').trim();
      if(!name||!email){ errEl.textContent=t('err_generic'); return; }
      if(pw.length<8){ errEl.textContent=t('err_pw'); return; }
      if(!fd.get('age')){ errEl.textContent=t('terms'); return; }
      busy(true);
      sb.auth.signUp({email:email,password:pw,options:{data:REF?{display_name:name,ref:REF}:{display_name:name},emailRedirectTo:authBack()}}).then(function(r){
        busy(false);
        if(r.error){ errEl.textContent=r.error.message||t('err_generic'); return; }
        var u=r.data&&r.data.user;
        /* Supabase sends no mail for an address that already has an account (identities is empty) */
        if(u&&u.identities&&u.identities.length===0){ errEl.textContent=t('signup_exists'); return; }
        if(!r.data.session){ S.authMsg=t('signup_done'); S.authTab='login'; render(false); }
      });
    } else {
      busy(true);
      sb.auth.signInWithPassword({email:email,password:pw}).then(function(r){ busy(false); if(r.error){ errEl.textContent=t('err_login'); } });
    }
  } else if(kind==='email'){
    var nm=String(fd.get('email')||'').trim(), msgEl=document.getElementById('s-mail-msg');
    if(!nm||nm===S.user.email) return;
    sb.auth.updateUser({email:nm},{emailRedirectTo:authBack()}).then(function(r){
      if(r.error){ msgEl.textContent=/rate/i.test(r.error.message||'')?t('reset_rate'):(r.error.message||t('err_generic')); return; }
      msgEl.textContent=t('set_email_sent'); });
  } else if(kind==='reset'){
    var rm=String(fd.get('email')||'').trim(); S.resetMail=rm;
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(rm)){ S.resetErr=t('email')+'?'; render(false); return; }
    if(resetLeft()) return;
    busy(true);
    sb.auth.resetPasswordForEmail(rm,{redirectTo:authBack()}).then(function(r){
      busy(false);
      var err=r&&r.error;
      if(err&&(err.status===429||/rate limit|security purposes/i.test(err.message||''))){ S.resetErr=t('reset_limit'); }
      else if(err){ S.resetErr=(err.status>=500||/sending|smtp/i.test(err.message||''))?t('reset_send_err'):(err.message||t('err_generic')); }
      else { S.resetErr=''; S.resetSent=rm; try{ sessionStorage.setItem('rs-reset-until',String(Date.now()+60000)); }catch(e){} }
      render(false);
    });
  } else if(kind==='newpw'){
    var p1=String(fd.get('pw')||''), p2=String(fd.get('pw2')||''), npErr=document.getElementById('np-err');
    if(p1.length<8){ npErr.textContent=t('err_pw'); return; }
    if(p1!==p2){ npErr.textContent=t('newpw_mismatch'); return; }
    busy(true);
    sb.auth.updateUser({password:p1}).then(function(r){ busy(false); if(r.error){ npErr.textContent=r.error.message||t('err_generic'); return; } S.recovery=false; toast(t('newpw_ok')); location.hash='#me'; });
  } else if(kind==='me'){
    var handle=String(fd.get('handle')||'').trim().toLowerCase(), errMe=document.getElementById('me-err');
    if(!/^[a-z0-9_.]{3,30}$/.test(handle)){ errMe.textContent=t('err_handle_fmt'); return; }
    var socials={}; SOC.forEach(function(s){ var v=String(fd.get('soc-'+s[0])||'').trim(); if(v) socials[s[0]]=v; });
    var upd={display_name:String(fd.get('name')||'').trim()||S.me.display_name,handle:handle,city:fd.get('city')||null,bio:String(fd.get('bio')||'').trim()||null,socials:socials};
    busy(true);
    sb.from('profiles').update(upd).eq('id',S.user.id).select().single().then(function(r){
      busy(false);
      if(r.error){ errMe.textContent=r.error.code==='23505'?t('err_handle'):t('err_generic'); return; }
      S.me=r.data; cache.profile={}; render(false); toast(t('saved'));
    });
  } else if(kind==='promoter'){
    if(needLogin()) return;
    var org=String(fd.get('org')||'').trim(); if(!org) return;
    busy(true);
    data(sb.from('promoter_requests').insert({profile_id:S.user.id,org_name:org.slice(0,80),website:String(fd.get('web')||'').trim().slice(0,300)||null,note:String(fd.get('note')||'').trim().slice(0,1000)||null}))
      .then(function(){ busy(false); toast(t('pro_sent')); return loadTier(); }).catch(function(err){ busy(false); fail(err); });
  } else if(kind==='verify'){
    var links=String(fd.get('links')||'').split(/\s+/).map(function(x){ return x.trim(); }).filter(Boolean).slice(0,5);
    busy(true);
    data(sb.from('artist_verifications').insert({profile_id:S.user.id,artist_name:String(fd.get('name')||'').trim(),proof_links:links}).select('id,status,created_at').single())
      .then(function(r){ S.verif=r; render(false); }).catch(function(err){ busy(false); fail(err); });
  } else if(kind==='post'){
    var pt=String(fd.get('title')||'').trim(); if(pt.length<3) return;
    var kindP=(S.me.role==='admin')?'news':'artist';
    busy(true);
    data(sb.from('posts').insert({author:S.user.id,kind:kindP,title:pt,body:String(fd.get('body')||'').trim()||null,link:safeUrl(String(fd.get('link')||'').trim())}))
      .then(function(){ toast(t('post_done')); loadHome(); }).catch(function(err){ busy(false); fail(err); });
  } else if(kind==='review'){
    if(needLogin()) return;
    var rv=+f.getAttribute('data-v'), rev=+f.getAttribute('data-ev')||null, rid=f.getAttribute('data-rid'), rerr=document.getElementById('rev-err');
    function num(n){ var x=fd.get(n); return x?+x:null; }
    var row={stars:num('r-stars'),sound:num('r-sound'),crowd:num('r-crowd'),door:num('r-door'),safety:num('r-safety'),body:String(fd.get('body')||'').trim()||null};
    if(rev){ row.lineup=num('r-lineup'); row.awareness=num('r-aware'); }
    if(!row.stars){ rerr.textContent=t('rev_need_star'); return; }
    busy(true);
    var q=rid?sb.from('reviews').update(Object.assign(row,{updated_at:new Date().toISOString()})).eq('id',+rid):sb.from('reviews').insert(Object.assign(row,{venue_id:rv,author:S.user.id},rev?{event_id:rev}:{}));
    data(q).then(function(){ toast(t('rev_saved')); if(rev){ delete EVR[rev]; if(!has(S.myEvRev,rev)) S.myEvRev.push(rev); buzz(); } else delete cache.reviews[rv]; return loadRatings(); }).then(function(){ busy(false); render(false); })
      .catch(function(err){ busy(false); fail(err); });
  } else if(kind==='crew'){
    if(needLogin()) return;
    var cb=String(fd.get('body')||'').trim(), ceid=+f.getAttribute('data-id');
    if(cb.length<2) return;
    busy(true);
    data(sb.from('crew_posts').insert({event_id:ceid,author:S.user.id,body:cb.slice(0,280)})).then(function(){ busy(false); delete cache.crew[ceid]; buzz(); loadCrewCounts(); render(false); })
      .catch(function(err){ busy(false); fail(err); });
  } else if(kind==='ride'){
    if(needLogin()) return;
    var reid=+f.getAttribute('data-id'), rfrom=String(fd.get('from')||'').trim(), rwhen=String(fd.get('when')||''), rseats=+fd.get('seats')||1, rnote=String(fd.get('note')||'').trim();
    if(rfrom.length<2||!rwhen) return;
    busy(true);
    data(sb.from('rides').insert({event_id:reid,driver:S.user.id,from_city:rfrom.slice(0,60),departs_at:berlinToISO(rwhen.slice(0,10),rwhen.slice(11,16)),seats:Math.max(1,Math.min(8,rseats)),note:rnote?rnote.slice(0,200):null}))
      .then(function(){ busy(false); delete cache.rides[reid]; buzz(); render(false); }).catch(function(err){ busy(false); fail(err); });
  } else if(kind==='msg'){
    var mb=String(fd.get('body')||'').trim(), mcid=+f.getAttribute('data-id');
    if(!mb) return;
    var inp=f.querySelector('#msg-b'); if(inp) inp.value='';
    if(S.edit&&S.edit.cid===mcid){ if(mb.indexOf('[[')===0) return; saveEdit(mcid,S.edit.id,mb); return; }
    sendMsg(mcid,mb,inp);
  } else if(kind==='report'){
    if(needLogin()) return;
    /* Einheitliches Schema mit der Flutter-App (DB 030): kind + ref_id/target_user, reason als Code */
    var row={reporter:S.user.id,reason:String(fd.get('reason')),note:String(fd.get('text')||'').trim().slice(0,500)||null};
    var rk=f.getAttribute('data-kind'), rid=f.getAttribute('data-id');
    if(rk==='event'||rk==='group'){ row.kind=rk; row.ref_id=+rid; }
    else if(rk==='message'){ row.kind='message'; row.ref_id=+rid; row.target_user=f.getAttribute('data-uid')||null; row.snippet=(f.getAttribute('data-snip')||'').slice(0,500)||null; }
    else { row.kind='profile'; row.target_user=rid; }
    busy(true);
    data(sb.from('reports').insert(row)).then(function(){ busy(false); f.reset(); var d=f.closest('details'); if(d) d.open=false; toast(t('report_sent')); if(S.mreport){ S.mreport=null; keepRender(); } }).catch(function(err){ busy(false); fail(err); });
  } else if(kind==='event'){
    var title=String(fd.get('title')||'').trim(), vid=+fd.get('venue'), date=fd.get('date'), errEv=document.getElementById('form-err');
    if(!title||!vid||!date){ errEv.textContent=t('f_err'); return; }
    var link=safeUrl(String(fd.get('link')||'').trim());
    var names=String(fd.get('lineup')||'').split(',').map(function(x){ return x.trim(); }).filter(Boolean).slice(0,40);
    var genres=fd.getAll('genre'); if(!genres.length) genres=['Techno'];
    busy(true);
    data(sb.from('events').insert({venue_id:vid,title:title,starts_at:berlinToISO(date,fd.get('time')||'22:00'),ends_at:(fd.get('end')&&fd.get('end')>date)?berlinToISO(fd.get('end'),'23:59'):null,time_known:!!fd.get('time'),kind:fd.get('kind')==='festival'?'festival':'club',genres:genres,no_phone:!!fd.get('nophone'),ticket_url:link,source_url:link,price_text:String(fd.get('price')||'').trim()||null,ticket_status:fd.get('tstatus')||null}).select('id,status').single())
      .then(function(row){
        var lp=names.length?data(sb.from('event_lineup').insert(names.map(function(n,i){ return {event_id:row.id,position:i,name:n}; }))):Promise.resolve();
        return lp.then(function(){ return row; });
      }).then(function(row){
        cache.subs=null;
        toast(row.status==='published'?t('sub_ok_pub'):t('sub_ok_pend'));
        return Promise.all([loadBase(),loadTier()]).then(function(){ location.hash=row.status==='published'?'#event-'+row.id:'#me'; });
      }).catch(function(err){ busy(false); if(/promoter_required/.test(err&&err.message||'')){ toast(t('pro_need')); loadTier(); location.hash='#promoter'; } else fail(err); });
  }
});

/* ---------- Start ---------- */
try{ var savedLang=localStorage.getItem('rs-lang'); if(savedLang==='de'||savedLang==='en') S.lang=savedLang; }catch(e){}
try{ S.lastSeen=localStorage.getItem('rs-seen'); localStorage.setItem('rs-seen',new Date().toISOString()); }catch(e){}
setInterval(function(){ var els=document.querySelectorAll('[data-cd]'); for(var i=0;i<els.length;i++){ var ce=evt(+els[i].getAttribute('data-cd')); if(ce) els[i].textContent=cdText(ce); } },30000);
window.addEventListener('hashchange',function(ev){
  var oldH=ev&&ev.oldURL?ev.oldURL.split('#')[1]||'':'', nh=location.hash.slice(1);
  if(/^(newgroup|addgrp-)/.test(nh)&&oldH!==nh){ S.pick=null; S.pkQ=''; if(nh==='newgroup') S.grpName=''; }
  /* Zurück-Links führen dahin, wo man herkam (Connect, Chats, Profil, Event …), nicht immer auf #chats */
  if(/^(newgroup|chat-)/.test(nh)&&oldH&&!/^(newgroup|addgrp-|chat-|chatinfo-|fwd)/.test(oldH)) S.backH='#'+oldH;
  if(oldH==='connect') CONNY=window.scrollY;
  S.reactPick=null; S.mmenu=null; S.mreport=null; S.rowMenu=null; S.lb=null;
  /* Chat verlassen: Tippt-Kanal zu, Aufnahme abbrechen, Wiedergabe stoppen */
  if(/^chat-/.test(oldH)&&('chat-'+chatCid())!==oldH){ sendTyping(true); leaveTyping(); if(S.rec) stopRec(false); if(VOICE.a){ try{ VOICE.a.pause(); }catch(e){} } }
  if(isListHash()&&Array.isArray(cache.chats)) refreshUnread(); else if(isListHash()) cache.chats=null;
  var toChat=/^chat-\d+$/.test(nh)&&S.jump==null;
  render(true);
  if(toChat) chatToEnd();
  if(S.jump!=null&&/^chat-/.test(nh)) setTimeout(function(){ if(S.jump!=null) jumpTo(S.jump); },60);
  if(nh==='connect'&&/^(newgroup|newmsg|chat-|chats|u-|following-|followers-|requests|archive|inbox)/.test(oldH)&&CONNY) window.scrollTo(0,CONNY); });

/* Bilder, die nicht laden (Avatar, Event-Banner), entfernen. Ohne onerror-Attribute, damit die CSP kein 'unsafe-inline' braucht */
document.addEventListener('error',function(ev){ var el=ev.target; if(!el||el.tagName!=='IMG') return; var b=el.closest('.evbanner'); if(b) b.remove(); else if(el.closest('.av')) el.remove(); },true);
render(false);
var first=true;
sb.auth.onAuthStateChange(function(evName,session){
  var rec=false; try{ rec=sessionStorage.getItem('rs-recovery')==='1'; }catch(e){}
  if(evName==='PASSWORD_RECOVERY'||(rec&&session)){ S.recovery=true; try{ sessionStorage.removeItem('rs-recovery'); }catch(e){} setTimeout(function(){ location.hash='#newpw'; },0); }
  var uid=session&&session.user?session.user.id:null, prev=S.user?S.user.id:null;
  S.user=session?session.user:null;
  AUTHED=true;
  if(uid===prev&&!first) return;
  first=false;
  resetCaches();
  rtStop(); COMMON={}; PEOPLEQ={}; S.draft={};
  /* supabase-js: do not call the client synchronously inside this callback */
  setTimeout(function(){ loadMine().then(function(){ if(S.user) rtStart(); if(S.user&&location.hash==='#login'){ var a=after(); try{ sessionStorage.removeItem('rs-after'); }catch(e){} location.hash=a&&a!=='#login'?a:'#me'; } else render(false); }); },0);
});
loadBase().then(function(){ render(false); });
})();

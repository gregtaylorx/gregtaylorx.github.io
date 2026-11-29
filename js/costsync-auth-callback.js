    // ── Config (public values — safe to ship in a static page) ──────────────
    // PLACEHOLDER — CostSync_1 does not exist yet (no Supabase project, see
    // CLAUDE.md/ROADMAP). Fill these in once it's created; nothing on this
    // page can work until then. Pattern copied verbatim from ZoneLink's
    // zonelink-auth-callback.html.
    var SUPABASE_URL  = 'https://__COSTSYNC_PROJECT_REF__.supabase.co';
    var SUPABASE_ANON = '__COSTSYNC_ANON_KEY__';

    // SCHEME must match the URL scheme registered in the app
    // (AndroidManifest <data android:scheme>) — the CostSync scheme, NOT
    // just the Android applicationId. PACKAGE is the Android app id, used
    // only to target the intent on Android. Both TODO — no native
    // android/ios scaffolding exists yet either, see ROADMAP.
    var SCHEME  = 'com.digitalnomadessentials.costsync';
    var PACKAGE = 'com.digitalnomadessentials.costsync';

    function buildDeepLink(path, queryStr) {
      var isAndroid = /Android/i.test(navigator.userAgent);
      if (isAndroid) {
        return 'intent://' + path + '?' + queryStr
             + '#Intent;scheme=' + SCHEME + ';package=' + PACKAGE + ';end';
      }
      return SCHEME + '://' + path + '?' + queryStr;
    }

    function render(icon, title, body, href, btnLabel, note) {
      document.getElementById('card').innerHTML =
        '<div class="icon">' + icon + '</div>' +
        '<h1>' + title + '</h1>' +
        '<p>' + body + '</p>' +
        (href ? '<a href="' + href + '" class="btn">' + btnLabel + '</a>' : '') +
        (note ? '<p class="note">' + note + '</p>' : '');
    }

    function showConfirmed() {
      var link = buildDeepLink('login-callback', 'type=confirmed');
      render('✅', 'Email Confirmed!',
        'Your email is confirmed. Open CostSync and sign in with your email and password.',
        link, 'Open CostSync',
        'CostSync must be installed on this device.');
    }

    // Used for already-consumed / expired links. Because an email security
    // scanner may have opened the link first (which already confirmed the
    // account), we guide the user to sign in rather than implying breakage.
    function showAlreadyDone() {
      var link = buildDeepLink('login-callback', 'type=confirmed');
      render('✅', 'Email Confirmed',
        'This link was already used — usually because your inbox opened it ' +
        'automatically, which confirms your account. Open CostSync and sign in.',
        link, 'Open CostSync', null);
    }

    function showRecovery(qs) {
      var link = buildDeepLink('login-callback', qs);
      render('🔑', 'Reset Your Password',
        'Tap below to open CostSync and set your new password.',
        link, 'Open CostSync',
        'CostSync must be installed on this device.');
    }

    // Genuinely expired / already-used recovery token.
    function showRecoveryExpired() {
      render('⚠️', 'Reset Link Expired',
        'This password reset link has expired or was already used. ' +
        'Open CostSync, tap “Forgot password?”, and request a new one.',
        null, null, null);
    }

    async function init() {
      var query = new URLSearchParams(window.location.search);
      var hash  = new URLSearchParams(window.location.hash.replace(/^#/, ''));

      var tokenHash   = query.get('token_hash');
      var type        = query.get('type') || hash.get('type') || '';
      var code        = query.get('code');

      // ── Recovery (password reset) with a PKCE code: works only on the phone
      //    that requested it. ──
      if (type === 'recovery' && code) {
        showRecovery('code=' + encodeURIComponent(code) + '&type=recovery');
        return;
      }

      // ── Password reset with token_hash: pass the one-time token straight to
      //    the app, unverified (same as the handoff pages). The app verifies it
      //    itself. This page never forwards access/refresh tokens. ──
      if (tokenHash && type === 'recovery') {
        if (/^[A-Za-z0-9_-]{8,256}$/.test(tokenHash)) {
          showRecovery('token_hash=' + encodeURIComponent(tokenHash) + '&type=recovery&flow=handoff');
        } else {
          showRecoveryExpired();
        }
        return;
      }

      // ── Signup / email confirmation with token_hash: verify here with a POST
      //    (scanner-safe). Nothing is handed to the app. ──
      if (tokenHash) {
        try {
          var client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON, {
            auth: { detectSessionInUrl: false, persistSession: false }
          });
          var result = await client.auth.verifyOtp({
            token_hash: tokenHash,
            type: type || 'email'
          });
          if (result.error) showAlreadyDone();
          else showConfirmed();
        } catch (e) {
          showAlreadyDone();
        }
        return;
      }

      // ── Legacy/fallback: confirmation via code or implicit token. ──
      if (code) {
        var link = buildDeepLink('login-callback',
          'code=' + encodeURIComponent(code) + '&type=' + encodeURIComponent(type || 'signup'));
        render('✅', 'Email Confirmed!',
          'Your email is confirmed. Tap below to open CostSync.',
          link, 'Open CostSync', 'CostSync must be installed on this device.');
        return;
      }

      if (type === 'recovery') showRecoveryExpired();
      else showAlreadyDone();
    }

    if (window.supabase) {
      init();
    } else {
      window.addEventListener('DOMContentLoaded', init);
    }

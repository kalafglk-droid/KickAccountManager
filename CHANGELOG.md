# 0.8.3
- An account whose points stop counting is moved to the built-in VPN automatically, once; a notification follows if that does not help.
- A VPN that worked, or was switched on by hand, stays on until switched off.

# 0.8.2
- Hide chat button: the stream fills the page; scheduled messages still send.
- A stream that falls more than 30 seconds behind is brought back to live.

# 0.8.1
- "Update now" button as soon as a version is found; checking again no longer resets a running download.
- Updates page with what each version brought.

# 0.8.0
- Built-in VPN: an account whose Kick connections keep failing is routed through Cloudflare WARP, using the bundled usque program (MIT). Nothing to install; other accounts and programs are not affected.
- A VPN button on each account turns it on or off by hand.

# 0.7.7
- Points page says whether each account is being credited: counting, not counting (15 watched minutes with no rise), checking, or balance unread.
- The exact balance is asked for again every five minutes after failures.
- A 404 page is only logged; the account cache is no longer cleared automatically (the manual button stays).

# 0.7.6
- Pages are no longer monitored through the debugger, and ad blocking is off by default (suspected of blank pages).
- The log says why a page is stuck loading, failing or reloading.

# 0.7.5
- Detect Kick's drawn 404 page ("Oops, something went wrong").

# 0.7.4
- Points: exact balance when Kick provides it; a passing 0 is no longer counted as a gain. Earned totals restart.
- Points per hour with the picture shown and hidden.
- 404 pages: the account cache is cleared (sign-in kept); manual button in settings.
- Lighter pages: ad and tracking hosts blocked; no Kick images while the picture is hidden.

# 0.7.3
- Hide the picture (all accounts or one): the stream keeps running at 160p.
- Sending is confirmed by Kick's answer; failed text no longer blocks later sends.
- Settings are flushed to disk, kept in dated backups and restored after a power cut.
- Watched channels are fully managed: kept open while live, closed while offline, even if opened by hand.

# 0.7.2
- Updates download by themselves; one button installs them silently and reopens the app.

# 0.7.1
- Alert when an account is signed out.
- Less clutter: no repeated tab list; accounts, log and about are under Settings.

# 0.7.0
- Fixed: enlarging an account made the other pages re-lay out and stutter.
- New design.
- Tabs opened by an alert close when the stream ends; scheduled messages only while live.
- Points: today, week, month, watch time.

# 0.6.2
- Timer on every tab.
- Live alerts per channel, with optional automatic opening for all accounts.

# 0.6.1
- Update button in the side menu.
- One quality setting for all streams; mute all; turn an account off without removing it.
- Add several channels at once, to one account or all; tabs are named after their channel.
- Points page; schedule table per tab (waits while you are typing).
- The last page and layout are restored on start.

# 0.6.0
- Fixed: a second tab covering another account.
- New interface: sidebar, 2x2 board, enlarge account, account pages, channels, schedules, log, settings; Arabic/English; dark/light.
- Fixed: interface saves overwriting schedule state; invisible tray icon; schedules now bound to their channel.
- New: stream watchdog, mute per account, account rename/reorder/disable, start with Windows, emergency stop.

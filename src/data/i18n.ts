export type Locale = "id" | "en";

export const copy = {
  id: {
    title:
      "Tiba Tiba Notch: Kendalikan AI Agent, Musik & Discord dari Notch Mac",
    description:
      "Aplikasi macOS native ringan yang mengubah notch MacBook jadi pusat komando untuk Claude Code, Codex, musik, Discord OLED, dan maskot interaktif Tibi.",
    htmlLang: "id",
    ogLocale: "id_ID",
    nav: ["Fitur", "Maskot", "Ekstensi", "Unduh"],
    anchors: ["fitur", "maskot", "ekosistem", "unduh"],
    navCta: "Unduh",
    language: "Pilih bahasa",
    menu: "Buka menu",
    theme: "Ganti tema",

    heroHeadline: "Notch Laptop kamu akhirnya kerja beneran.",
    heroLead:
      "Berhenti gonta-ganti jendela cuma buat approve Claude Code, skip lagu, atau cek Discord. Tiba Tiba Notch menaruh semuanya tepat di atas layar, lokal, native, dan ditemani Tibi yang benar-benar hidup.",
    heroPrimary: "Unduh untuk macOS",
    heroSecondary: "Kenalan dulu",
    heroStreamNote: "Mendukung macOS 12+ Universal (Apple Silicon & Intel)",

    notchIdleLabel: "Maskot interaktif Tibi",
    notchTabs: ["Tibi", "Agents", "Media", "Discord"],
    notchStateIdle: "Idle",
    notchStateExpanded: "Expanded",
    notchApproveLabel: "Menunggu izin",
    notchNoPending: "Semua permintaan selesai. Tibi kembali tenang.",
    notchAgentPrompt1: "Claude Code · Bash",
    notchAgentPrompt2: "Codex · Edit file",
    notchAllow: "Izinkan",
    notchDeny: "Tolak",
    notchAlways: "Selalu izinkan",
    notchResetQueue: "Reset antrean",
    notchApprovedToast: "Diizinkan · loopback OK",
    notchDeniedToast: "Ditolak · dikirim ke agen",
    notchPlay: "Putar",
    notchPause: "Jeda",
    notchPlayingLabel: "Sedang diputar · 112 BPM",
    notchPausedLabel: "Jeda · siap menari",
    notchMute: "Mute",
    notchDeafen: "Deafen",
    notchVoiceRoute: "Audio ke Discord Desktop via RPC",
    notchVoiceIdle: "OLED WebView tidur otomatis saat idle",

    compareTitle: "Lebih banyak hal bisa dilakukan tanpa pindah jendela.",
    beforeLabel: "Tanpa Tiba Tiba Notch",
    afterLabel: "Dengan Tiba Tiba Notch",
    compareRows: [
      {
        before: "Permintaan izin dari agen AI mudah terlewat saat kamu sibuk.",
        after:
          "Tibi memberi tahu saat agen AI membutuhkan izin. Kamu bisa langsung mengizinkan atau menolaknya.",
      },
      {
        before:
          "Harus mencari aplikasi musik setiap kali ingin mengganti lagu.",
        after:
          "Putar, jeda, atau ganti lagu dari Apple Music, Spotify, dan YouTube Music tanpa meninggalkan pekerjaanmu.",
      },
      {
        before:
          "Percakapan Discord tersembunyi di jendela lain saat kamu bekerja.",
        after:
          "Buka Discord dari notch untuk mengikuti percakapan. Panggilan suara tetap menggunakan aplikasi Discord di komputermu.",
      },
      {
        before: "Notch di bagian atas layar belum banyak digunakan.",
        after:
          "Tibi menemanimu di notch. Ia mengikuti gerakan kursor, berkedip saat disentuh, dan menari mengikuti musik.",
      },
    ],

    featuresTitle: "Dirancang buat flow kerja cepat, bukan sekadar hiasan.",
    featuresLead:
      "Akses hal-hal yang kamu butuhkan dengan cepat, agar kamu bisa tetap fokus pada pekerjaanmu.",

    agentTitle: "Agen AI tetap berjalan, kamu tetap fokus.",
    agentText:
      "Hubungkan Claude Code, Codex, Antigravity, OpenCode, atau Hermes. Saat mereka membutuhkan izin atau jawabanmu, Tibi akan langsung memberi tahu.",
    agentBullets: [
      "Lihat permintaan yang menunggu dan pilih untuk mengizinkan atau menolaknya",
      "Permintaan diproses langsung di komputermu",
      "Hubungkan agen AI dengan bantuan pengaturan otomatis",
    ],

    mediaTitle: "Musik tetap dekat saat kamu bekerja.",
    mediaText:
      "Putar, jeda, dan ganti lagu dari Apple Music, Spotify, atau YouTube Music langsung dari notch. Untuk YouTube Music, hubungkan ekstensi pendamping di browser kamu.",
    mediaBullets: [
      "Tibi ikut menari saat musik diputar",
      "Warna Tibi menyesuaikan dengan musik yang kamu dengarkan",
      "Ekstensi meminta izin yang diperlukan untuk menghubungkan YouTube Music",
    ],

    discordTitle: "Percakapan Discord selalu dekat.",
    discordText:
      "Ikuti percakapan dan lihat pesan penting langsung dari notch. Saat ingin bergabung ke panggilan suara, kamu akan diarahkan ke aplikasi Discord di komputermu.",
    discordBullets: [
      "Buka percakapan tanpa meninggalkan pekerjaanmu",
      "Discord berhenti sementara saat ditutup untuk membantu menghemat baterai",
      "Bisukan mikrofon atau suara dengan cepat saat menggunakan Discord",
    ],

    studioTitle:
      "Kenalan lebih dekat dengan Tibi.",
    studioLead:
      "Ajak Tibi berinteraksi, coba berbagai ekspresinya, dan pilih warna yang paling kamu suka.",
    studioMoodLabel: "Ekspresi & Aksi",
    studioPresetLabel: "10 Preset Warna Asli",
    studioMediaToggle: "Sesuaikan warna Tibi dengan musik",
    studioBtnCalm: "Tenang",
    studioBtnPending: "Izin AI (!)",
    studioBtnQuestion: "Pertanyaan (?)",
    studioBtnDance: "Menari",
    studioBtnWink: "Kedip (1×)",
    studioBtnDizzy: "Pusing (3×)",

    ecosystemTitle: "Musik di browser, terhubung ke notch.",
    ecosystemLead:
      "Hubungkan YouTube Music di browser dengan Tiba Tiba Notch agar kamu bisa mengatur musik tanpa berpindah jendela.",
    repoFirefoxDesc: "Untuk Mozilla Firefox dan Zen Browser.",
    repoChromeDesc: "Untuk Google Chrome, Arc, Brave, Edge, dan Vivaldi.",
    extensionLink: "Lihat repositori ekstensi",

    installTitle: "Bawa Tibi ke laptopmu.",
    installLead:
      "Unduh Tiba Tiba Notch dan nikmati akses cepat ke musik, agen AI, dan percakapanmu.",
    installCardTitle: "Tiba Tiba Notch",
    installBtnFallback: "Lihat unduhan",
    installBtnDirect: "Unduh",
    installStreamChecking: "",
    installStreamLive: "Versi terbaru:",

    footerNote: "Powered by",
    footerDownload: "Unduh",
    missing: "Halaman tidak ditemukan.",
    home: "Kembali ke beranda",
  },
  en: {
    title: "Tiba Tiba Notch: AI Agents, Music & Discord in Your Mac's Notch",
    description:
      "A lightweight native macOS app that turns your MacBook notch into a command center for Claude Code, Codex, music, OLED Discord, and the interactive Tibi mascot.",
    htmlLang: "en",
    ogLocale: "en_US",
    nav: ["Features", "Mascot", "Extensions", "Download"],
    anchors: ["features", "mascot", "ecosystem", "download"],
    navCta: "Download",
    language: "Choose language",
    menu: "Open menu",
    theme: "Change theme",

    heroHeadline: "Your laptop's notch, finally pulling its weight.",
    heroLead:
      "Stop bouncing between windows just to approve Claude Code, skip a track, or glance at Discord. Tiba Tiba Notch puts them right where your eyes already are, native, local, and fronted by a mascot that feels alive.",
    heroPrimary: "Download for macOS",
    heroSecondary: "Meet Tibi",
    heroStreamNote: "Supports macOS 12+ Universal (Apple Silicon & Intel)",

    notchIdleLabel: "Interactive Tibi mascot",
    notchTabs: ["Tibi", "Agents", "Media", "Discord"],
    notchStateIdle: "Idle",
    notchStateExpanded: "Expanded",
    notchApproveLabel: "Needs approval",
    notchNoPending: "Queue clear. Tibi is back at ease.",
    notchAgentPrompt1: "Claude Code · Bash",
    notchAgentPrompt2: "Codex · Edit file",
    notchAllow: "Allow",
    notchDeny: "Deny",
    notchAlways: "Always allow",
    notchResetQueue: "Reset queue",
    notchApprovedToast: "Allowed · sent over loopback",
    notchDeniedToast: "Denied · returned to agent",
    notchPlay: "Play",
    notchPause: "Pause",
    notchPlayingLabel: "Now playing · 112 BPM",
    notchPausedLabel: "Paused · ready to dance",
    notchMute: "Mute",
    notchDeafen: "Deafen",
    notchVoiceRoute: "Voice routed to Discord Desktop RPC",
    notchVoiceIdle: "OLED WebView suspends automatically when idle",

    compareTitle: "Do more without switching windows.",
    beforeLabel: "Without Tiba Tiba Notch",
    afterLabel: "With Tiba Tiba Notch",
    compareRows: [
      {
        before: "It is easy to miss an AI agent’s request while you are busy.",
        after:
          "Tibi lets you know when an AI agent needs permission, so you can allow or deny it right away.",
      },
      {
        before:
          "Finding your music app every time you want to change a song.",
        after:
          "Play, pause, or change songs from Apple Music, Spotify, and YouTube Music without leaving your work.",
      },
      {
        before:
          "Discord conversations are tucked away in another window while you work.",
        after:
          "Open Discord from the notch to follow conversations. Voice calls still use the Discord app on your computer.",
      },
      {
        before: "The notch at the top of your screen is waiting to be used.",
        after:
          "Tibi keeps you company in the notch, following your cursor, winking when tapped, and dancing to music.",
      },
    ],

    featuresTitle: "Built for fast flow, not menu bar clutter.",
    featuresLead:
      "Quickly access what you need, so you can stay focused on your work.",

    agentTitle: "Keep your AI agents moving while you stay focused.",
    agentText:
      "Connect Claude Code, Codex, Antigravity, OpenCode, or Hermes. When they need your permission or an answer, Tibi will let you know.",
    agentBullets: [
      "See waiting requests and choose whether to allow or deny them",
      "Requests are handled directly on your computer",
      "Connect your AI agents with help from automatic setup",
    ],

    mediaTitle: "Keep your music close while you work.",
    mediaText:
      "Play, pause, and change songs from Apple Music, Spotify, or YouTube Music right from the notch. Connect the companion browser extension for YouTube Music.",
    mediaBullets: [
      "Tibi dances along while your music plays",
      "Tibi’s colors adapt to the music you’re listening to",
      "The extension requests the permissions needed to connect YouTube Music",
    ],

    discordTitle: "Keep Discord conversations close.",
    discordText:
      "Follow conversations and see important messages right from the notch. When you join a voice call, you’ll be directed to the Discord app on your computer.",
    discordBullets: [
      "Open conversations without leaving your work",
      "Discord pauses when closed to help save battery",
      "Quickly mute your microphone or audio while using Discord",
    ],

    studioTitle: "Get to know Tibi.",
    studioLead:
      "Interact with Tibi, explore different expressions, and choose your favorite colors.",
    studioMoodLabel: "Expression & Actions",
    studioPresetLabel: "10 Native Color Presets",
    studioMediaToggle: "Match Tibi’s colors to the music",
    studioBtnCalm: "Calm",
    studioBtnPending: "Agent Alert (!)",
    studioBtnQuestion: "Question (?)",
    studioBtnDance: "Dance",
    studioBtnWink: "Wink (1×)",
    studioBtnDizzy: "Dizzy (3×)",

    ecosystemTitle: "Bring browser music to your notch.",
    ecosystemLead:
      "Connect YouTube Music in your browser to Tiba Tiba Notch and control your music without switching windows.",
    repoFirefoxDesc: "For Mozilla Firefox and Zen Browser.",
    repoChromeDesc: "For Google Chrome, Arc, Brave, Edge, and Vivaldi.",
    extensionLink: "View extension repository",

    installTitle: "Bring Tibi to your laptop.",
    installLead:
      "Download Tiba Tiba Notch for quick access to your music, AI agents, and conversations.",
    installCardTitle: "Tiba Tiba Notch",
    installBtnFallback: "View downloads",
    installBtnDirect: "Download",
    installStreamChecking: "",
    installStreamLive: "Latest version:",

    footerNote: "Powered by",
    footerDownload: "Download",
    missing: "Page not found.",
    home: "Back home",
  },
} satisfies Record<Locale, unknown>;

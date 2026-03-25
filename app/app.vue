<template>
  <div class="app-shell">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<style>
:root {
  --bg: #f6efe5;
  --bg-soft: #fbf7f2;
  --panel: rgba(255, 251, 247, 0.84);
  --panel-strong: #fffaf4;
  --line: rgba(125, 91, 63, 0.18);
  --text: #33251c;
  --muted: #7b6758;
  --accent: #c96f4a;
  --accent-deep: #a65233;
  --accent-soft: rgba(201, 111, 74, 0.12);
  --success: #4f8a63;
  --shadow: 0 24px 70px rgba(105, 70, 41, 0.12);
  --font-sans: "Aptos", "Segoe UI Variable", "Trebuchet MS", "Segoe UI", sans-serif;
  --font-display: "Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, serif;
}

html,
body {
  margin: 0;
  padding: 0;
  min-height: 100%;
  background:
    radial-gradient(circle at top left, rgba(237, 189, 146, 0.32), transparent 28%),
    radial-gradient(circle at right 20%, rgba(205, 129, 94, 0.18), transparent 22%),
    linear-gradient(180deg, #fcf7f1 0%, #f5ecdf 100%);
  color: var(--text);
  font-family: var(--font-sans);
}

body::before {
  content: '';
  position: fixed;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(rgba(255, 255, 255, 0.24), rgba(255, 255, 255, 0.24)),
    repeating-linear-gradient(
      135deg,
      rgba(201, 111, 74, 0.03) 0,
      rgba(201, 111, 74, 0.03) 16px,
      transparent 16px,
      transparent 48px
    );
  opacity: 0.75;
}

.app-shell {
  min-height: 100vh;
}
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(125, 91, 63, 0.08);
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(145, 107, 79, 0.42);
  border-radius: 4px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(145, 107, 79, 0.6);
}
</style>

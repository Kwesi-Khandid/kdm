<template>

</template>

<style scoped>
  :root {
    --bg: #f5f7fa;
    --card: #fff;
    --text: #111827;
    --muted: #6b7280;
    --accent: #fbbf24; /* star color */
    --shadow: 0 4px 10px rgba(0,0,0,0.08);
  }

  body {
    margin: 0;
    font: 16px/1.5 system-ui, sans-serif;
    background: var(--bg);
    padding: 40px 20px;
  }

  .reviews {
    display: grid;
    gap: 20px;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    max-width: 1100px;
    margin: auto;
  }

  .review {
    background: var(--card);
    border-radius: 18px;
    padding: 16px 20px;
    box-shadow: var(--shadow);
    position: relative;
  }

  .review::after {
    content: "";
    position: absolute;
    left: 20px;
    bottom: -12px;
    width: 20px;
    height: 20px;
    background: var(--card);
    clip-path: polygon(0 100%, 100% 0, 100% 100%);
    box-shadow: -3px 3px 6px rgba(0,0,0,0.05);
  }

  .header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
  }

  .avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
    background: #ddd;
  }

  .user {
    font-weight: 600;
    color: var(--text);
  }

  .date {
    font-size: 13px;
    color: var(--muted);
  }

  .stars {
    color: var(--accent);
    font-size: 14px;
    margin-bottom: 10px;
  }

  .text {
    font-size: 15px;
    color: var(--text);
  }


/* Backdrop */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 50;
}

/* Modal */
.modal {
  background: var(--card);
  border-radius: 18px;
  padding: 20px;
  max-width: 700px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: var(--shadow);
  position: relative;
}

/* Close button */
.close-btn {
  position: absolute;
  top: 10px;
  right: 14px;
  border: none;
  background: transparent;
  font-size: 20px;
  cursor: pointer;
  color: var(--muted);
}



</style>

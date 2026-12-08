---
{
  "title": "SQUASH LEAP",
  "subtitle": "Game Design & Level Design Case Study",
  "theme": "squash",
  "meta_title": "Squash Leap | Game & Level Design Case Study",
  "meta_description": "Game design, art style, level design breakdown, and playtest review for Squash Leap, a casual Unity 2D platformer.",
  "meta_items": [
    {"label": "Engine", "value": "Unity 2D"},
    {"label": "Genre", "value": "Casual Platformer"},
    {"label": "Focus", "value": "Game & Level Design"},
    {"label": "Development", "value": "Solo Project"}
  ],
  "video_url": "https://youtu.be/7SA0xAAiKoI",
  "cover_image": "squash-leap-cover.jpg"
}
---

# 1. Game Design

I wanted this game to have something unique. I came up with using jumping as the primary locomotion instead of walking or sprinting. Since frogs have a significant advantage in jumping over walking, I made a frog the protagonist. I also wanted a second unique mechanic, so I added a tongue mechanic similar to the one in the Spider-Man games.

---

# 2. Artstyle

I want the art style to reflect that the game is a super casual platformer that doesn't demand much from the player. I wanted everything to look vibrant and fun.

---

# 3. Level Design

### Training

<img src="squash-leap-training.jpg" alt="Squash Leap level design — Training section" class="cs-level-img">

This section teaches the player the core mechanics: jump, grapple, and grapple + pull. At the end, the player uses a lever to open the door.

### Combo & Timing

<img src="squash-leap-combo.jpg" alt="Squash Leap level design — Combo section" class="cs-level-img">

This section requires the player to chain multiple grapple pulls in quick succession to reach the top of the platform.

<img src="squash-leap-timing.jpg" alt="Squash Leap level design — Timing section" class="cs-level-img">

This section focuses on timing. The player boards the moving platform, uses the lever to unlock the door, then jumps back onto the still-moving platform to reach the next section.

### Unique Obstacle

<img src="squash-leap-obstacle.jpg" alt="Squash Leap level design — Unique Obstacle section" class="cs-level-img">

Since most of the level consists of grapple points and platforms, the areas could start to feel alike and become forgettable. I wanted to add something unique but simple, without extra player code or UI. My solution was a rock that rolls down a slanted platform and, after a short interval, teleports back to the top.

<img src="squash-leap-exit.jpg" alt="Squash Leap level design — Exit section" class="cs-level-img">

The player jumps onto the bottom platform, performs a charged jump, and uses the lever in mid-air to open the door to the exit. This section reuses the moving platforms and door trigger from earlier.

---

# 4. Review and Feedback

Playtesters said that although they liked the gameplay and the unique mechanic, they disliked having to restart the entire level after accidentally dying. They also found jumping repeatedly instead of walking or sprinting boring, since you have to keep tapping a key.

---

# 5. Gameplay & Design Document

::: video-card squash-leap-cover.jpg Watch Gameplay on YouTube

<a href="https://www.behance.net/gallery/259422843/Squah-Leap" target="_blank" rel="noopener noreferrer" class="cs-doc-link">View Original Document on Behance ↗</a>

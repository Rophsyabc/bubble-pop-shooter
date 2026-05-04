# Developing "Bubble Pop!": From Design to App

To convert your Stitch designs into a working bubble shooter game, follow this high-level roadmap.

## 1. Choose Your Game Engine
Since you have a mobile-first design, I recommend one of these frameworks:
*   **Unity (C#):** The industry standard for 2D/3D games. Great for cross-platform (iOS/Android) and has a massive library of plugins for ads, analytics, and social features.
*   **Godot (GDScript/C#):** An excellent, lightweight, open-source alternative that is fantastic for 2D games like bubble shooters.
*   **Flutter (Dart) / React Native:** If the game is very UI-heavy with simple physics, these are great. For high-performance "popping" physics, Unity or Godot is better.

## 2. Asset Preparation
*   **Export UI:** Use the **Export to Figma** button in Stitch to get your layouts into Figma. From there, export buttons, icons, and backgrounds as PNGs or SVGs.
*   **Slicing:** Break down your screens into reusable components (e.g., the "Claim" button, the "Level Card", the "Bubble" itself).
*   **Sprite Sheets:** Combine small icons and bubbles into sprite sheets to optimize performance.

## 3. Core Gameplay Logic (The "Engine")
You'll need to code the following systems:
*   **Grid System:** A hexagonal grid to handle bubble placement.
*   **Launcher Physics:** Logic to aim and fire bubbles at specific angles.
*   **Collision Detection:** Determining when a fired bubble hits the cluster.
*   **Match-3 Logic:** A recursive algorithm to find and "pop" bubbles of the same color.
*   **Falling Physics:** Bubbles that lose their connection to the top must fall down.

## 4. UI Implementation
*   **Canvas/View Hierarchy:** Recreate the Stitch layouts using your engine's UI system (Unity UI or Godot Control nodes).
*   **Navigation:** Use a "Scene Manager" to switch between the Main Menu, Shop, and Gameplay screens you've already designed.
*   **Dynamic Data:** Hook up your UI to real data (e.g., fetching coin balance from a local save file or a server).

## 5. Backend & Monetization
*   **Storage:** Use Firebase or PlayFab to store player profiles, leaderboard ranks, and clan data.
*   **Shop Integration:** Implement In-App Purchases (IAP) for the power-ups we designed.

## 6. Polishing (The "Juice")
This is what makes bubble shooters fun:
*   **Particles:** Add "pop" effects, sparkles for victories, and trails for the fireball.
*   **Tweening:** Use animations for buttons and the "Daily Reward" chest opening.
*   **Sound:** Add satisfying "plink" and "pop" sound effects.

---
**Next Step:** Would you like me to generate a more detailed **Technical Specification (PRD)** for a specific part of the game, like the Shop logic or the Tournament system?
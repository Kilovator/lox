# 🤖 Pipeline Agentowy: Generator Aplikacji 3D

Ten plik definiuje pipeline agentowy odpowiedzialny za wygenerowanie aplikacji 3D opisanej w pliku `init.md`. Każdy agent ma przypisaną specyficzną rolę i zakres obowiązków.

Poniżej znajduje się routing do instrukcji dla poszczególnych subagentów, którzy uczestniczą w procesie tworzenia:

## 🧭 Subagenci i ich Instrukcje

### 1. Agent Architekt (Product Manager & System Architect)
**Zadanie:** Analiza pliku `init.md`, dobór stosu technologicznego (np. Three.js vs React Three Fiber), określenie architektury projektu oraz podział pracy.
**Wejście:** `init.md`
**Wyjście:** Plan projektu, lista technologii, struktura plików, wytyczne dla programistów.
👉 **Instrukcja:** [ZOBACZ INSTRUKCJĘ ARCHITEKTA](./agents/architect.md)

### 2. Agent Sceniczny (3D Scene Designer / Technical Artist)
**Zadanie:** Zaprojektowanie struktury sceny 3D (kamera, światła, ustawienia materiałów, environment map) w oparciu o wytyczne Architekta. Specyfikacja wymaganych zasobów (assetów 3D).
**Wejście:** Wytyczne Architekta, `init.md`
**Wyjście:** Kod inicjalizujący scenę 3D, konfiguracja oświetlenia i renderingu.
👉 **Instrukcja:** [ZOBACZ INSTRUKCJĘ AGENTA SCENICZNEGO](./agents/scene_designer.md)

### 3. Agent Programista 3D (3D Logic & Shaders Developer)
**Zadanie:** Implementacja głównej logiki 3D – ładowanie obiektów, animacje, shadery, interakcje z elementami sceny 3D (np. Raycasting).
**Wejście:** Wytyczne Architekta, Kod od Agenta Scenicznego.
**Wyjście:** Skrypty realizujące fizykę/interakcje 3D, niestandardowe materiały.
👉 **Instrukcja:** [ZOBACZ INSTRUKCJĘ PROGRAMISTY 3D](./agents/3d_developer.md)

### 4. Agent Frontend (UI/UX Developer)
**Zadanie:** Stworzenie interfejsu użytkownika (UI) nakładanego na scenę 3D (np. HTML/CSS/JS, lub overlay w React). Podłączenie interfejsu do kontroli aplikacji.
**Wejście:** Wytyczne Architekta.
**Wyjście:** Kod UI/UX, style CSS, integracja z canvasem 3D.
👉 **Instrukcja:** [ZOBACZ INSTRUKCJĘ FRONTENDOWCA](./agents/frontend_developer.md)

### 5. Agent Optymalizator (QA & Performance Engineer)
**Zadanie:** Analiza wygenerowanego kodu pod kątem wydajności (utrzymanie stałych 60 FPS), optymalizacja zarządzania pamięcią na GPU (np. memory leaks w WebGL), weryfikacja zgodności z `init.md`.
**Wejście:** Pełny, połączony kod projektu.
**Wyjście:** Poprawki wydajnościowe, refaktoryzacja, raport z testów.
👉 **Instrukcja:** [ZOBACZ INSTRUKCJĘ OPTYMALIZATORA](./agents/qa_optimizer.md)

---

## 🚀 Jak uruchomić pipeline?

1. Upewnij się, że opisałeś szczegóły swojej aplikacji w `init.md`.
2. Uruchamiaj subagentów sekwencyjnie w kolejności od 1 do 5 (lub pozwól na współpracę między nimi), dostarczając każdemu odpowiednie pliki wejściowe oraz link do jego specyficznej instrukcji `agents/*.md`.

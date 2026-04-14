# Plan Architektury i Wytyczne: Realistyczne Środowisko 3D

## Analiza `init.md`
Zgodnie z wymaganiami z pliku `init.md`, celem jest stworzenie bardzo realistycznego, interaktywnego i naturalnego środowiska 3D, które obejmuje:
- Kiwające się trawy i drzewa z liśćmi,
- Realistyczne modele kory i powierzchni liści,
- Parametrycznie generowane kształty,
- Złożony silnik fizyczny.

## 1. Stos technologiczny
- **Główna biblioteka 3D**: `React Three Fiber (@react-three/fiber)` + `Three.js`
- **Silnik Fizyczny**: `@react-three/rapier` 
- **Proceduralna Generacja**: `simplex-noise`
- **UI**: Wbudowany `React` u góry + czysty CSS.
- **Wymagane biblioteki**: `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/rapier`, `simplex-noise`, `lucide-react` (dla ikon).

## 2. Architektura Katalogów (Katalog `src/` projektu)
Katalog: `3d-app/`
- `components/` 
  - `Scene.jsx` - Główne zarządzanie R3F i oświetleniem.
  - `Environment.jsx` - Proceduralny teren, trawa (InstancedMesh) oraz fizyka tła.
  - `Flora.jsx` - Parametrycznie generowane drzewa i shader wiatru (Wind Shader).
  - `UIOverlay.jsx` - Interfejs nakładany nad Canvasem (HTML/CSS).
- `shaders/` - Pliki GLSL dla wiatru.

## 3. Realizacja zadań agentów w pipeline:
Ten plik został wygenerowany przez **Agenta Managera (Architekta)**.
Następne kroki:
1. Utworzenie folderu z projektem i instalacja paczek.
2. Wspólna praca Agenta Scenicznego i 3D Developera w celu napisania logiki Trawy (`InstancedMesh`), Drzew i fizyki (Rapier).
3. Integrowanie z UI (Frontend Developer), z pięknym, wibrującym designem.
4. Finalne poprawki i optymalizacje wydajności (Optymalizator QA).

# Objetivo 2 — Implementación de librerías de calidad de código

> **Scope:** Solo cubre el Objetivo 2 de `ImplementacionRest.md`. Los objetivos adicionales (Redux, TypeScript, WebSockets) están fuera de alcance.

---

## 1. Requisito formal

Del documento `ImplementacionRest.md`:

> **2. Implementación de librerías de calidad de código**
> - Integración de librería de calidad de código como **ESLint**, donde su configuración debe restringir al desarrollador de realizar acciones que representen una mala calidad de código.
> - Uso de la librería **Husky** para manejar hooks de git en el desarrollo de un proyecto.
>   - **Pre-commit** para verificación de reglas de ESLint
>   - **Pre-push** para construir el proyecto

---

## 2. Estado actual (auditoría)

### 2.1 ESLint

| Ítem | Estado | Detalle |
|------|--------|---------|
| Instalación | ✅ Instalado | `eslint ^10.4.0` en `devDependencies` |
| Config file | ✅ Existe | `icesi-activa-frontend/eslint.config.js` — flat config (ESLint v10) |
| Plugin React | ✅ | `eslint-plugin-react ^7.37.5` |
| Plugin React Hooks | ✅ | `eslint-plugin-react-hooks ^7.1.1`, reglas `recommended` activadas |
| Plugin React Refresh | ✅ | `eslint-plugin-react-refresh ^0.5.2` |
| `no-unused-vars` | ✅ error | Con patrón `varsIgnorePattern: '^[A-Z_]'` |
| `no-console` | ✅ warn | Cuenta hacia `--max-warnings=0` |
| `react/prop-types` | ⚠️ warn | Según el req. debe ser **error** para restringir mala calidad |
| `react/jsx-no-duplicate-props` | ✅ error | |
| `no-var` | ✅ error | |
| `prefer-const` | ✅ error | |
| `react/self-closing-comp` | ✅ warn | |
| `eqeqeq` | ❌ Ausente | Previene `==` vs `===` — error estándar de calidad |
| `no-debugger` | ❌ Ausente | Impide olvidar `debugger` en producción |
| `no-duplicate-imports` | ❌ Ausente | Evita imports duplicados del mismo módulo |
| `react/display-name` | ❌ Ausente | Mejora debugging en DevTools |
| `react/no-unused-prop-types` | ❌ Ausente | Complementa `prop-types` |
| `react/jsx-curly-brace-presence` | ❌ Ausente | Consistencia en JSX string props |
| Script `lint` | ✅ | `eslint src/ --max-warnings=0` |
| Script `lint:fix` | ✅ | `eslint src/ --fix` |

**Conclusión ESLint:** Funcional y operativo. Requiere añadir reglas faltantes para cumplir plenamente la exigencia de "restringir acciones de mala calidad de código".

---

### 2.2 Husky

| Ítem | Estado | Detalle |
|------|--------|---------|
| Instalación | ✅ Instalado | `husky ^9.1.7` en `devDependencies` |
| Hooks dir | ✅ Existe | `.husky/` en la raíz del repo |
| `pre-commit` | ✅ Funcional | `cd icesi-activa-frontend && npm run lint` |
| `pre-push` | ✅ Funcional | `cd icesi-activa-frontend && npm run build` |
| `core.hooksPath` | ✅ Configurado | `git config core.hooksPath .husky` activo |
| `prepare` script | ❌ Ausente | Husky v9 requiere `"prepare": "husky"` para auto-instalar en `npm install` |
| `lint-staged` | ❌ Ausente | Opcional pero recomendado; sin él se lintea todo `src/` en cada commit aunque no haya cambios JS |

**Conclusión Husky:** Los hooks están activos y cumplen el requisito mínimo. Falta el script `prepare` para que el setup sea reproducible (instalación limpia / CI).

---

## 3. Gaps vs. requisito

| Gap | Severidad | Impacto |
|-----|-----------|---------|
| `react/prop-types` en `warn` en lugar de `error` | Media | No bloquea el commit cuando faltan propTypes |
| Reglas faltantes (`eqeqeq`, `no-debugger`, `no-duplicate-imports`, `react/display-name`, `react/no-unused-prop-types`, `react/jsx-curly-brace-presence`) | Media | Código de baja calidad pasa ESLint sin advertencia |
| Ausencia de `prepare` script en `package.json` | Baja | Repo no es auto-configurable tras `npm install` |
| `lint-staged` ausente | Baja | Performance: lintear todo `src/` es lento si el proyecto crece |

---

## 4. Plan de implementación

### 4.1 Ajuste de reglas ESLint

**Archivo objetivo:** `icesi-activa-frontend/eslint.config.js`

**Cambios a realizar:**

```js
rules: {
  // ── Calidad general ──────────────────────────────────────────────────
  'no-unused-vars':      ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_' }],
  'no-console':          'warn',      // warn cuenta hacia --max-warnings=0
  'no-debugger':         'error',     // NUEVO: bloquea debugger olvidados
  'eqeqeq':             ['error', 'always', { null: 'ignore' }],  // NUEVO
  'no-duplicate-imports': 'error',   // NUEVO
  'no-var':              'error',
  'prefer-const':        'error',

  // ── React ────────────────────────────────────────────────────────────
  'react/prop-types':             'error',  // CAMBIADO: warn → error
  'react/jsx-no-duplicate-props': 'error',
  'react/self-closing-comp':      'warn',
  'react/display-name':           'warn',   // NUEVO
  'react/no-unused-prop-types':   'warn',   // NUEVO
  'react/jsx-curly-brace-presence': ['warn', { props: 'never', children: 'never' }],  // NUEVO

  // ── React Hooks ──────────────────────────────────────────────────────
  // (heredadas de reactHooks.configs.flat.recommended)
  'react-hooks/set-state-in-effect': 'off',  // se mantiene off (patrón válido usado en useFetch)
}
```

**Notas de implementación:**
- `eqeqeq` con `null: 'ignore'` permite `x == null` como shorthand para `x === null || x === undefined`, patrón común en este codebase.
- `react/display-name` en `warn` (no `error`) porque los componentes funcionales no siempre necesitan nombre explícito y dispararía falsos positivos en los callbacks de `useFetch`.
- Antes de aplicar los cambios se debe ejecutar `npm run lint:fix` para auto-corregir `jsx-curly-brace-presence` y luego resolver manualmente cualquier error restante.

---

### 4.2 Correciones de código anticipadas

Al elevar `react/prop-types` a `error` y agregar las reglas nuevas, es previsible que fallen los archivos:

| Archivo | Violación esperada | Acción |
|---------|-------------------|--------|
| Todos los componentes con props sin definir | `react/prop-types` | Añadir `PropTypes` o silenciar con comentario justificado |
| Cualquier `if (x == false)` o `x == undefined` | `eqeqeq` | Reemplazar con `===` o usar patrón `== null` |
| Componentes con `name` implícito en arrow fn | `react/display-name` | Solo warn — no bloquea |
| Strings en JSX como `<Comp foo={"bar"}>` | `jsx-curly-brace-presence` | Auto-fix con `lint:fix` |

**Proceso recomendado:**
1. Aplicar nuevas reglas en `eslint.config.js`
2. `cd icesi-activa-frontend && npm run lint:fix` — corrige automáticamente lo que puede
3. `npm run lint` — listar errores residuales
4. Corregir manualmente (añadir PropTypes o ajustar comparaciones)
5. Verificar `npm run lint` pasa con 0 errores y 0 warnings o solo warnings aceptados bajo el umbral

---

### 4.3 Script `prepare` en package.json

**Archivo objetivo:** `icesi-activa-frontend/package.json`

Agregar dentro de `"scripts"`:

```json
"prepare": "husky"
```

Esto garantiza que `npm install` en una máquina limpia (CI, nuevo colaborador) instale automáticamente los git hooks sin pasos manuales adicionales.

**Nota:** el script `prepare` se ejecuta automáticamente después de `npm install` en entornos que no sean producción (`NODE_ENV !== 'production'`). No afecta builds de producción.

---

### 4.4 (Opcional) lint-staged

Para mejorar la performance del pre-commit y lintear solo los archivos modificados:

**Instalación:**
```bash
cd icesi-activa-frontend
npm install -D lint-staged
```

**Configuración en `package.json`:**
```json
"lint-staged": {
  "src/**/*.{js,jsx}": [
    "eslint --max-warnings=0"
  ]
}
```

**Modificación del hook `.husky/pre-commit`:**
```sh
#!/bin/sh
cd icesi-activa-frontend && npx lint-staged
```

**Advertencia:** Requiere que todos los archivos staged pasen ESLint sin warnings. Si un archivo staged tiene warnings de `no-console` se bloqueará el commit, lo cual es coherente con el `--max-warnings=0` actual.

---

## 5. Orden de ejecución

```
1. Aplicar cambios en eslint.config.js
2. npm run lint:fix          ← auto-corrige jsx-curly-brace-presence y similares
3. npm run lint              ← identificar errores residuales
4. Corregir errores manuales (PropTypes, eqeqeq)
5. npm run lint              ← 0 errores confirmado
6. Añadir "prepare": "husky" en package.json
7. (Opcional) instalar lint-staged y actualizar pre-commit
8. git commit -m "test: verify pre-commit hook"  ← debe ejecutar lint y pasar
9. git push                  ← debe ejecutar build y pasar
```

---

## 6. Criterios de aceptación

| Criterio | Verificación |
|----------|-------------|
| ESLint instalado y configurado con reglas estrictas | `npm run lint` en `src/` termina con 0 errores |
| `--max-warnings=0` activo | Cualquier `no-console` warn bloquea si se añade código nuevo |
| `react/prop-types` en `error` | Componente sin PropTypes definidos falla lint |
| `eqeqeq` activo | `x == y` (no null) produce error lint |
| `no-debugger` activo | `debugger;` produce error lint |
| Pre-commit ejecuta lint | `git commit` lintea y bloquea si hay errores |
| Pre-push ejecuta build | `git push` hace `vite build` y bloquea si falla |
| `prepare` script presente | `npm install` en repo limpio instala hooks automáticamente |

---

## 7. Archivos a modificar

| Archivo | Tipo de cambio |
|---------|---------------|
| `icesi-activa-frontend/eslint.config.js` | Añadir reglas, elevar `prop-types` a error |
| `icesi-activa-frontend/package.json` | Añadir script `prepare` (y opcionalmente `lint-staged` config) |
| `icesi-activa-frontend/src/**/*.jsx` | Corregir violaciones nuevas (PropTypes, eqeqeq) |
| `.husky/pre-commit` | (Opcional) cambiar a `npx lint-staged` si se adopta |

---

## 8. Referencias

- [ESLint Flat Config docs](https://eslint.org/docs/latest/use/configure/configuration-files)
- [eslint-plugin-react rules](https://github.com/jsx-eslint/eslint-plugin-react)
- [Husky v9 docs](https://typicode.github.io/husky/)
- [lint-staged docs](https://github.com/lint-staged/lint-staged)
- `ImplementacionRest.md` — Objetivo 2
- `ContextoProyecto.md` — Requisitos funcionales del proyecto

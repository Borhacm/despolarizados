# Analítica de Despolarizados

Eventos en GA4 con `@bocalma/ds/analytics` (adaptador GA4, Consent Mode v2, cookie compartida
`bocalma_consent`). Se configuran en `src/components/DsMetrics.tsx`.

- **Clics de componentes de servidor**: atributos `data-ev="evento"` + `data-ev-param="valor"`
  (el listener delegado del DS los convierte en `param`). Los enlaces a otros dominios emiten
  `outbound_click` solos; `data-ev-skip` lo evita.
- **Parámetros comunes en todos los eventos**: `brand` (`despolarizados`), `page_path`, `locale`.
- Los nombres de evento no cambian respecto a la versión anterior, así que los informes de GA
  siguen funcionando. **Los parámetros sí**: pasan de español a inglés y son los mismos que en
  Bocalma.

## Catálogo

| Evento | Dónde | Parámetros |
|---|---|---|
| `story_open` | StoryCard | `item_id`, `card_type` (destacada, angulo_muerto, lista) |
| `outbound_click` | Ficha de historia (noticia original) | `outlet`, `bias_side`, `item_id` |
| `share` | HistoriaShareOptions (ShareMenu del DS) | `method` (x, whatsapp, linkedin, facebook, reddit, copy, native, instagram, image_horizontal, image_vertical), `item_id`, `content_type` |
| `filter_use` | StoryFilters (envío del formulario) | `has_query`, `outlet`, `bias_side`, `time_window` |
| `search` / `search_no_results` | Página de resultados (TrackSearch) | `search_term`, `results_count` (primera página) |
| `trending_click` | TrendingChips | `search_term`, `position` |
| `sort_change` | Portada | `sort_order` |
| `follow_medio` | FollowMedioButton | `outlet`, `action` (follow, unfollow) |
| `newsletter_signup` | FeedEmailSignup, ScrollSubscribeModal | `frequency`, `location` |
| `form_error` | Login, boletín | `form_id`, `error_type` (server, network, validation) |
| `web_vital` | Todas | `metric`, `value`, `rating`, `attribution_target` |
| `page_not_found` | 404 | `page_path`, `referrer` |
| `consent_choice` | Banner | `choice` |

## Cambio de parámetros (fase 2)

| Antes | Ahora |
|---|---|
| `origen` | `page_path` (automático) |
| `historia_id` | `item_id` (+ `content_type: historia` en `share`) |
| `medio` | `outlet` |
| `lado`, `orientacion` | `bias_side` |
| `tipo` | `card_type` |
| `orden` | `sort_order` |
| `termino` | `search_term` |
| `posicion` | `position` |
| `frecuencia` | `frequency` |
| `ubicacion` | `location` |
| `accion` (`seguir`/`dejar`) | `action` (`follow`/`unfollow`) |
| `con_busqueda` | `has_query` |
| `ventana` | `time_window` |
| `method: copy_link` | `method: copy` |

## Dimensiones personalizadas que hay que registrar en GA4

En **Administrar → Definiciones personalizadas → Crear dimensión personalizada** (ámbito
*Evento*): `brand`, `outlet`, `bias_side`, `card_type`, `sort_order`, `position`, `frequency`,
`location`, `action`, `has_query`, `time_window`, `form_id`, `error_type`, `metric`, `rating`,
`attribution_target`, `choice`. Métrica personalizada: `value` (de `web_vital`, unidad estándar).
`item_id`, `content_type`, `method`, `search_term` y `page_path` ya son parámetros de GA4.

Las dimensiones antiguas en español dejan de recibir datos desde el despliegue: archívalas cuando
ya no hagan falta para comparar periodos.

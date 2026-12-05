# Feature Requests

## 1. Audio File Optimization
**Reported by:** User  
**Description:** Optimize audio files the way we optimize images.  
- Some songs are 15 MB+ (larger than spritesheets)  
- File size doesn't correlate entirely with length
- Likely contains inaudible frequencies we could strip  
- Similar problem to PNG optimization (contains data we can't perceive)

**Potential Implementation:**
- Support for common audio formats (MP3, WAV, OGG, FLAC)
- Frequency analysis to remove inaudible ranges
- Bitrate optimization
- Format conversion (e.g., WAV → MP3/OGG)
- Metadata stripping (similar to image EXIF removal)

**Complexity:** Medium-High (new domain, requires audio processing library)
**Priority:** Medium (nice-to-have, expands optimizer scope)

---

## 2. Selective Frame Trimming / Frame Grouping
**Reported by:** User
**Description:** Let users choose which animations get trimmed.

**Background:**
- Funkin Packer shows all sprites as individual frames
- Some animations use `frameY` offset for movement illusion (these benefit from trimming)
- Other animations have large hitboxes without `frameY` usage (actual frame movement, should NOT be trimmed)
- Currently trim is all-or-nothing

**Proposed Feature:**
- UI to preview all imported frames/animations
- Checkboxes to choose which animations to trim
- Group frames by animation name/prefix
- Per-animation trim settings

**Example Use Case:**
```
Animation "walk" → Enable trimming (uses frameY)
Animation "idle" → Disable trimming (large hitbox, no frameY)
```

**Complexity:** Medium (requires frame grouping logic, UI for selection)
**Priority:** Medium-High (quality-of-life improvement for game developers)

---

## Implementation Notes

### Audio Optimization: Open Questions
- FFmpeg integration vs native Go libraries (e.g., beep, oto)
- Psychoacoustic models for frequency filtering
- Quality vs size trade-offs
- Common use cases in game development

### Selective Trimming: Open Questions
- How to detect/group animations (naming conventions?)
- API design: pass frame indices? animation name patterns?
- Frame selection UI in the web app
- Backward compatibility with current trim behavior


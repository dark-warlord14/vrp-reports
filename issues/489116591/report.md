# OOB Read in ANGLE Metal Backend During Block-Compressed PBO Texture Upload Crashes GPU Process on Mac

| Field | Value |
|-------|-------|
| **Issue ID** | [489116591](https://issues.chromium.org/issues/489116591) |
| **Status** | Accepted |
| **Severity** | S3-Low |
| **Priority** | P2 |
| **Component** | Blink>WebGL |
| **Platforms** | Android, Fuchsia, Linux, Mac, Windows, ChromeOS |
| **Reporter** | je...@gmail.com |
| **Assignee** | kb...@chromium.org |
| **Created** | 2026-03-02 |
| **Bounty** | $3,000.00 |

## Description

---

### Report description

ANGLE Metal: ETC2 Row Pitch Uses Texel Width Instead of Block Width lead to OOB Heap Read

---

### Bug location

#### Where do you want to report your vulnerability?

Chrome VRP – Report security issues affecting the Chrome browser. [See program rules](https://bughunters.google.com/about/rules/5745167867576320/chrome-vulnerability-reward-program-rules)

---

### The problem

#### Please describe the technical details of the vulnerability

## Summary

`convertAndSetPerSliceSubImage` computes `dstRowPitch = pixelBytes × width` — `pixelBytes` is per 4×4 block (8B for ETC2\_RGB8) but `width` is in texels, giving a **4× inflated stride**. Metal's `replaceRegion` reads past the CPU staging buffer into adjacent GPU-process heap. On Apple Silicon unified memory, cross-origin GPU data is leaked via `readPixels()`.

## Root Cause

### Step 1: Missing compressed PBO alignment validation

```
// validationES3.cpp — ValidateES3TexImageParametersBase (called by ValidateES3TexImage2DParameters)
if (!isCompressed)
{
    size_t offset            = reinterpret_cast<size_t>(pixels);
    size_t dataBytesPerPixel = static_cast<size_t>(GetTypeInfo(type).bytes);
    if ((offset % dataBytesPerPixel) != 0)
    {
        ANGLE_VALIDATION_ERROR(GL_INVALID_OPERATION, kDataTypeNotAligned);
        return false;
    }
}
// *** No block-level alignment check for compressed formats ***
// PBO offset=1 passes unchecked for ETC2/BC formats

```
### Step 2: Misaligned offset forces CPU conversion path

```
// TextureMtl.mm — setPerSliceSubImage
if (unpackBuffer)
{
    uintptr_t offset = reinterpret_cast<uintptr_t>(pixels);
    GLuint minRowPitch;
    // ...compute minRowPitch...
    if (offset % imageFormat.actualAngleFormat().pixelBytes || pixelsRowPitch < minRowPitch)
    {
        // offset(1) % pixelBytes(8) ≠ 0 → routes to convertAndSetPerSliceSubImage
        return convertAndSetPerSliceSubImage(context, slice, mtlArea, internalFormat,
                                             type, pixelsAngleFormat, pixelsRowPitch,
                                             pixelsDepthPitch, unpackBuffer, pixels, imageDef);
    }
}

```
### Step 3: PBO mapped to CPU, recursive call strips buffer context

```
// TextureMtl.mm — convertAndSetPerSliceSubImage (first call, unpackBuffer != nullptr)
if (unpackBuffer)
{
    uint32_t offset = static_cast<uint32_t>(reinterpret_cast<uintptr_t>(pixels));

    BufferMtl *unpackBufferMtl = mtl::GetImpl(unpackBuffer);
    if (!imageFormat.getCaps().isRenderable() || imageFormat.intendedAngleFormat().isBlock || ...)
    {
        const uint8_t *clientData = unpackBufferMtl->getBufferDataReadOnly(contextMtl);
        clientData += offset;
        // Recursive call with unpackBuffer=nullptr
        ANGLE_TRY(convertAndSetPerSliceSubImage(
            context, slice, mtlArea, internalFormat, type, pixelsAngleFormat,
            pixelsRowPitch, pixelsDepthPitch, nullptr, clientData, imageDef));
    }
}

```
### Step 4: The Bug — block-compressed pitch computed with texel width

```
// TextureMtl.mm — convertAndSetPerSliceSubImage (recursive call, unpackBuffer==nullptr)
else
{
    const angle::Format &dstFormat = angle::Format::Get(imageFormat.actualFormatId);
    const size_t dstRowPitch       = dstFormat.pixelBytes * mtlArea.size.width;
    //           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    //           BUG: pixelBytes=8 (per 4×4 block), width=128 (texels, not blocks)
    //           Result: 8 × 128 = 1024 (should be 8 × 32 = 256)

    if (imageFormat.intendedAngleFormat().isBlock)
    {
        // ...
        const size_t dstDepthPitch = dstRowPitch * mtlArea.size.height;  // also inflated
        // Passes inflated pitch to Metal
        ANGLE_TRY(UploadTextureContents(context, dstFormat, mtlArea,
                                         mtl::kZeroNativeMipLevel, slice, pixels,
                                         dstRowPitch, dstDepthPitch, ...));
        // → replaceRegion reads source data with 4× stride
    }
}

```
## Impact

Adjacent Metal buffers from other origins are read and exfiltrated via `readPixels()`.

## Reproduction Steps

Requirements: macOS Apple Silicon, Google Chrome (ANGLE Metal backend)

1. Open `canvas.html` in a tab — draws a pixel-art image and sprays 630 GPU buffers (~11MB) with the canvas pixel data
2. Wait for **"READY"** status
3. Open `poc.html` in a new tab (same browser)
4. `poc.html` automatically triggers the OOB read via ETC2 PBO misaligned offset and displays:
   - **Leaked texture**: OOB heap data visualized as a decoded texture (changes on each reload)
   - **Leaked heap dump**: 4096 bytes of raw OOB data from GPU process memory (changes on each reload)
5. Expected: exploit texture identical to reference (no diff)
6. Actual : **~40,000 bytes differ** — heap data from GPU process leaked into texture and extracted via `readPixels()`

## Attached Files

| File | Description |
| --- | --- |
| `canvas.html` | Victim page — draws pixel art on Canvas2D, sprays GPU buffers with raw RGBA pixel data |
| `poc.html` | Exploit page — triggers ETC2 OOB heap read, shows leaked texture + hex dump |

#### Impact analysis

## Impact

Adjacent Metal buffers from other origins are read and exfiltrated via `readPixels()`.

---

### The cause

#### What version of Chrome have you found the security issue in?

145.0.7632.117

#### Is the security issue related to a crash?

Yes, it is related to a crash.

#### Choose the type of vulnerability

Information Leak

#### How would you like to be publicly acknowledged for your report?

sweetchip

## Attachments

- [poc1.png](attachments/poc1.png) (image/png, 188.4 KB)
- [poc2.png](attachments/poc2.png) (image/png, 133.6 KB)
- [poc.html](attachments/poc.html) (text/html, 6.2 KB)
- [canvas.html](attachments/canvas.html) (text/html, 3.6 KB)

## Timeline

### ct...@chromium.org (2026-03-07)

Duping into [Issue 489579953](https://issues.chromium.org/issues/489579953) which tickles the same root cause but has a reproducible segfault.

### sw...@gmail.com (2026-03-07)

redacted

### ct...@chromium.org (2026-03-07)

Both will be under consideration, but [Issue 489116591](https://issues.chromium.org/issues/489116591) is directly actionable while this one was not immediately reproducible. (See <https://bughunters.google.com/about/rules/chrome-friends/chrome-vulnerability-reward-program-rules#report-quality:~:text=When%20a%20later,the%20two%20reports> )

### ch...@google.com (2026-07-09)

This bug has been closed for more than 14 weeks. Removing issue access restrictions.

---
*Data from [Chromium Issue Tracker](https://issues.chromium.org/issues/489116591)*

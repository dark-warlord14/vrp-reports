# Preview Link Android: URL spoofing in address bar if scheme is later in URL

| Field | Value |
|-------|-------|
| **Issue ID** | [362545037](https://issues.chromium.org/issues/362545037) |
| **Status** | Fixed |
| **Severity** | S3-Low |
| **Priority** | P3 |
| **Component** | UI>Browser>Mobile>CustomTabs, UI>Browser>Mobile>PreviewTab |
| **Platforms** | Android |
| **Reporter** | hi...@gmail.com |
| **Assignee** | ji...@chromium.org |
| **Created** | 2024-08-27 |
| **Bounty** | $8,500.00 |

## Description

Security Bug

Important: Please do not change the component of this bug manually.

Please READ THIS FAQ before filing a bug: https://chromium.googlesource.com/chromium/src/+/HEAD/docs/security/faq.md

Please see the following link for instructions on filing security bugs: https://www.chromium.org/Home/chromium-security/reporting-security-bugs

Reports may be eligible for reward payments under the Chrome VRP: https://g.co/chrome/vrp

NOTE: Security bugs are normally made public once a fix has been widely deployed.

-------------------------

VULNERABILITY DETAILS
This report refers to the bug:
https://issues.chromium.org/issues/40072988

The fixed bug issue #40072988 explains that the address bar will not always display the origin of the URL. The address bar will display other parts of the URL if there is a scheme in the URL, such as the string "https" in a query parameter, path, or other parts of the URL that can cause spoofing.

However, there is another thing that can still be exploited by attackers, namely using the DATA URL wrapped in base64 which does not display the origin of the address bar and instead should display "data:text/html;base64" the address bar on the "Preview Link" android only displays the end of its base64 hash "....qZ3Rss=" this can be exploited as spoofing because the user will feel on the right site after the falsification of information in the confusing bar.

If using the domain it has been fixed but the DATA URL section and opened in the Preview Link is still vulnerable to this on Android Canary and Chrome Official.

VERSION
Chrome Version: Chrome 128.0.6613.88 [stable] and Chrome Canary 130.0.6675.0
Operating System: Android 14; Infinix X678B Build/UP1A.231005.007

REPRODUCTION CASE
1. Open https://omapip.co-id.id/spoof.html
2. Hold on the Button and Click Preview Link
3. Address bar will be show "....Pg0KPC9odG1sPg=="

CREDIT INFORMATION
Externally reported security bugs may appear in Chrome release notes. If this bug is included, how would you like to be credited?
Reporter credit: Om Apip

## Attachments

- [css.html](attachments/css.html) (text/html, 8.6 KB)
- [logo_strip_2x.html](attachments/logo_strip_2x.html) (text/html, 8.6 KB)
- [gmail.gif](attachments/gmail.gif) (image/gif, 283.5 KB)
- [avatar.png](attachments/avatar.png) (image/png, 6.5 KB)
- [google.png](attachments/google.png) (image/png, 13.5 KB)
- [images.png](attachments/images.png) (image/png, 179 B)
- [send.php](attachments/send.php) (application/x-httpd-php, 447 B)
- [spoof.html](attachments/spoof.html) (text/html, 32.7 KB)
- [POC_android_CHROME_official_128.mp4](attachments/POC_android_CHROME_official_128.mp4) (video/mp4, 7.4 MB)
- [POC_android_Canary_130.mp4](attachments/POC_android_Canary_130.mp4) (video/mp4, 5.9 MB)
- [Screenshot_1.png](attachments/Screenshot_1.png) (image/png, 88.5 KB)
- [new_poc.mp4](attachments/new_poc.mp4) (video/mp4, 5.4 MB)
- [cct.ct.url-scheme.png](attachments/cct.ct.url-scheme.png) (image/png, 130.2 KB)

## Timeline

### ti...@chromium.org (2024-08-28)

(security shepherd)

Pretty cool variant!

This does seem like a variant of <https://issues.chromium.org/issues/40072988>. I think we could also get the bug by doing all of your javascript and then adding a comment at the end that looks like accounts.google.com.

```
href="data:text/html,<script>insert fake signing javascript</script> 
                                 https://accounts.google.com/signin"

```

- Foundin 128
- S2 as it is a URL spoofing bug and the previous page shows the `data:` scheme. However there are three dots before the base64 encoded data (and the URL in the case above)
- OS: Android

ender@ you fixed [crbug.com/40072988](https://crbug.com/40072988), would you be a good owner for this one?

### pe...@google.com (2024-08-28)

Setting milestone because of s2 severity.

### en...@google.com (2024-08-28)

*Probably not* - the repro steps appear to be CCT specific and it may be best handled by CCT owners - especially because I'm about to be out for a couple weeks.

what is unclear is what is the requested course of action. can you share what you'd expect to happen when `data:` urls are opened?

`data:` urls in Chrome (not sure about CCT) are not considered "safe"; i think the problem is linked to multiple aspects of how CCT chooses to represent the page URL - the security icon is simply an `(i)`nfo (whereas in Chrome it is a `⚠` warning sign. Chrome also scrolls the UrlBar to reveal `data:text/html` which appears to not be the case with CCTs.

so.. two requests

1. can you confirm whether representing information the same way (warning icon, revealing `data:` scheme) suffices? (frankly speaking i don't think so - because most people don't know what a `data:` url is) and
2. i think it's best to route this to Preview folks - or the CCT folks, unless there's a recommendation to change how Chrome/Omnibox behaves as well.

lastly, i'm open to looking into this bug if it can wait a few weeks.

### ti...@chromium.org (2024-08-28)

(security shepherd)

It seems reasonable that Preview/CCT should handle this in the same way Chrome/Omnibox does (which appears more correct). Dropping to S3 because the omnibox in the page before handle this correctly.

1. Handling this in Preview in the same way we handle this in omnibox seems reasonable (Warning icon + revealing `data:`). However, maybe we don't need to Preview `data://` schemes at all and can remove that functionality?

### hi...@gmail.com (2024-08-28)

Hi warning ICON is because my website is indeed free and not reliable because of what, it can be used for trusted websites and without warning icon, I will create the POC on google site. 

### hi...@gmail.com (2024-08-29)

You can see the evidence below that there is no warning on the site page, this will confuse users, and they will not even realize that the site accessed in the preview link is fake. I hope that this clarification can change the severity of  #comment5 and  #comment4
cc @ti...@chromium.org
cc @id...@google.com

### tw...@google.com (2024-12-04)

Re #5, one concrete use case I've encountered is on Google Shopping data: URIs are used for the images. I suspect that's probably the current uses of data: + preview page is pretty low, though. We could add data to confirm and if it's sufficiently low and Chrome PMs are supportive, I'd be supportive of simply suppressing the preview page option on data: URLs as a likely lighter lift than updating the preview page security indicator to support this case.

### ap...@google.com (2025-01-05)

Project: chromium/src  

Branch: main  

Author: Jinsuk Kim <[jinsukkim@chromium.org](mailto:jinsukkim@chromium.org)>  

Link:      <https://chromium-review.googlesource.com/6142553>

[CCT] Record histogram for URL scheme on context menu

---


Expand for full commit details
```
[CCT] Record histogram for URL scheme on context menu 
 
Adds a histogram for URL scheme the context menu is brought up for. 
This is done to check the volume of data scheme against the others, 
and hide 'Preview page' item in the menu if the volume is low enough. 
 
Low-Coverage-Reason: Class already had a low base coverage 
Bug: 362545037 
Change-Id: I90e8013bfc7c6749009f0ffed5c33962891f287b 
Reviewed-on: https://chromium-review.googlesource.com/c/chromium/src/+/6142553 
Commit-Queue: Jinsuk Kim <jinsukkim@chromium.org> 
Reviewed-by: Sinan Sahin <sinansahin@google.com> 
Cr-Commit-Position: refs/heads/main@{#1402199}

```

---

Files:

- M `chrome/android/java/src/org/chromium/chrome/browser/contextmenu/ChromeContextMenuPopulator.java`
- M `tools/metrics/histograms/metadata/custom_tabs/enums.xml`
- M `tools/metrics/histograms/metadata/custom_tabs/histograms.xml`

---

Hash: f986537090a315aa823a57c13bfd8caf69bf4177  

Date:  Sun Jan 05 07:05:37 2025


---

### ji...@chromium.org (2025-01-20)

The portion of data URL scheme is low enough (0.005%) to justify the proposal above (suppressing the preview page menu for data: URL).

Adding boonsiri@ for the input - we can sidestep the security issue by not showing the action 'preview page' on CCT context menu.

### bo...@google.com (2025-02-05)

SGTM given the lower traffic. 

### ap...@google.com (2025-02-06)

Project: chromium/src  

Branch: main  

Author: Jinsuk Kim <[jinsukkim@chromium.org](mailto:jinsukkim@chromium.org)>  

Link:      <https://chromium-review.googlesource.com/6184388>

[CCT] Suppress preview page for data: url on CCT

---


Expand for full commit details
```
[CCT] Suppress preview page for data: url on CCT 
 
The volume of data: url scheme opening preview page on CCT 
is pretty low. This CL suppresses the menu item as it could 
present a potential security problem. 
 
Histogram/enum added for the stats were also removed as they 
were for one-off measurement. 
 
Bug: 362545037 
Change-Id: I72b6cf77507157b8f8dfdac43dee127530c9415a 
Reviewed-on: https://chromium-review.googlesource.com/c/chromium/src/+/6184388 
Reviewed-by: Sinan Sahin <sinansahin@google.com> 
Commit-Queue: Jinsuk Kim <jinsukkim@chromium.org> 
Cr-Commit-Position: refs/heads/main@{#1416995}

```

---

Files:

- M `chrome/android/java/src/org/chromium/chrome/browser/contextmenu/ChromeContextMenuPopulator.java`
- M `tools/metrics/histograms/metadata/custom_tabs/enums.xml`
- M `tools/metrics/histograms/metadata/custom_tabs/histograms.xml`

---

Hash: ce7064982527865ee63c8fd136fe2cca52fbdb10  

Date:  Thu Feb 06 13:38:45 2025


---

### pe...@google.com (2025-02-06)

Dear owner, thanks for fixing this bug. We've reopened it because:

- It is not clear which CLs have ‘fixed’ (=required to consider the bug resolved; e.g. not logging) this bug. Please fill in the “Fixed By Code Changes” field with the appropriate Gerrit url to disambiguate using the following guidelines:
  - If there are multiple CLs required, please list all.
  - If the fix landed in a third party library (v8, Dawn, etc), please list the third party commits - not the rolls.
  - If there are cherrypicks or back merges, please list the original commits which landed on HEAD.
  - If there is no relevant Gerrit link (i.e. the fix does not live in or roll into Chromium), please use the value ‘NA’.
  - If this is a non-browser ChromeOS-specific bug, please move it to component 1335705 in the Google issue tracker.
  - If this field requires human intervention for some reason, please add this bug to the hotlist id 6265590.
    After resolving the above issue(s), this bug can be marked closed again. Thanks for your time!

### pe...@google.com (2025-02-06)

Dear owner, thanks for fixing this bug. We've reopened it because:

- Some CLs listed in the “Fixed By Code Changes” field are invalid and have been removed. Please provide an appropriate Gerrit url that matches the pattern: `https://<host>-review.googlesource.com/c/<repo>/+/<change_number>` or use the value 'NA' and re-mark this bug as fixed. If this field requires human intervention for some reason, please add this bug to the hotlist id 6265590.After resolving the above issue(s), this bug can be marked closed again. Thanks for your time!

### tw...@google.com (2025-03-04)

Jinsuk, friendly nudge to respond to [comment #14](https://issues.chromium.org/issues/362545037#comment14)

### sp...@google.com (2025-03-13)

** NOTE: This is an automatically generated email **

Hello,

Congratulations! The Chrome Vulnerability Rewards Program (VRP) Panel has decided to award you $1000.00 for this report.

Rationale for this decision:
report of lower impact security UI spoof


Important: If you aren't already registered with Google as a supplier, p2p-vrp@google.com will reach out to you. If you have registered in the past, no need to repeat the process – you can sit back and relax, and we will process the payment soon.

If you have any payment related requests, please direct them to p2p-vrp@google.com. Please remember to include the subject of this email and the email address that the report was sent from.


Thank you for your efforts and helping us make Chrome more secure for all users!

Cheers,
Chrome VRP Panel Bot


P.S. One other thing we'd like to mention:

* Please do NOT publicly disclose details until a fix has been released to all our users. Early public disclosure may cancel the provisional reward. Also, please be considerate about disclosure when the bug affects a core library that may be used by other products. Please do NOT share this information with third parties who are not directly involved in fixing the bug. Doing so may cancel the provisional reward. Please be honest if you have already disclosed anything publicly or to third parties. Lastly, we understand that some of you are not interested in money. We offer the option to donate your reward to an eligible charity. If you prefer this option, let us know and we will also match your donation - subject to our discretion. Any rewards that are unclaimed after 12 months will be donated to a charity of our choosing.
Please contact security-vrp@chromium.org with any questions.

### am...@chromium.org (2025-03-13)

Congratulations Om Apip! Thank you for your efforts and reporting this issue to us.

### dx...@google.com (2025-05-02)

Project: chromium/src  

Branch: main  

Author: Jinsuk Kim [jinsukkim@chromium.org](mailto:jinsukkim@chromium.org)  

Link:      <https://chromium-review.googlesource.com/6495694>

[ephemraltab] Disable context menu item for data: URL

---


Expand for full commit details
```
     
    Context menu from long-pressing on a link does not show 
    'Preview Tab' if the link is of data: URL. It was enabled 
    for CCT, now extended to BrApp. 
     
    Bug: 362545037, 374606639 
    Change-Id: I8ade8b638a2f50a52c35158b7ef7ec1e690bb913 
    Reviewed-on: https://chromium-review.googlesource.com/c/chromium/src/+/6495694 
    Commit-Queue: Jinsuk Kim <jinsukkim@chromium.org> 
    Reviewed-by: Sinan Sahin <sinansahin@google.com> 
    Cr-Commit-Position: refs/heads/main@{#1455164}

```

---

Files:

- M `chrome/android/java/src/org/chromium/chrome/browser/contextmenu/ChromeContextMenuPopulator.java`
- M `chrome/android/javatests/src/org/chromium/chrome/browser/contextmenu/ChromeContextMenuPopulatorTest.java`

---

Hash: 9bbf6dc40784336baad22ebe1e002ccd8a38239b  

Date:  Fri May 2 20:15:13 2025


---

### ch...@google.com (2025-06-11)

This bug has been closed for more than 14 weeks. Removing issue access restrictions.

### ch...@google.com (2026-12-11)

This bug has been closed for more than 30 days. Removing issue access restrictions.

---
*Data from [Chromium Issue Tracker](https://issues.chromium.org/issues/362545037)*

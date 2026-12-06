# Side-channel attack can deanonymize users (potential risk to journalists and activists) "Targeted Deanonymization via the Cache Side Channel: Attacks and Defenses"

| Field | Value |
|-------|-------|
| **Issue ID** | [40058436](https://issues.chromium.org/issues/40058436) |
| **Status** | Assigned |
| **Severity** | S1-High |
| **Priority** | P3 |
| **Component** | Privacy>Fingerprinting |
| **Platforms** | Android, Linux, Mac, Windows, ChromeOS |
| **Reporter** | is...@oy.ne.ro |
| **Assignee** | cl...@chromium.org |
| **Created** | 2022-01-08 |
| **Bounty** | $1,000.00 |

## Description

UserAgent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.2 Safari/605.1.15

Steps to reproduce the problem:
Dear Google,

My co-authors and I are security researchers from the New Jersey Institute of Technology. On 1/Feb, we plan to submit a paper to the USENIX Security Symposium, titled "Targeted Deanonymization via the Cache Side Channel: Attacks and Defenses".

In this paper, we describe a side-channel attack technique which lets a malicious website discover whether a visitor to the website bears a certain public identifier, such as an email address or a Twitter handle. Our attack works against multiple operating systems, including Windows, MacOS and Android. It affects multiple browsers, including Tor, Safari and Chrome. It can target major sites including Google, Twitter, LinkedIn, TikTok, Facebook, Instagram and Reddit.

We also present a full-featured defense against the attack, deployed as a browser extension. The paper includes an artifact repository containing a proof-of-concept attack, which can be accessed here:

https://github.com/leakuidatorplusteam/artifacts

We attach a draft of the paper, including some guidance for browser vendors, website creators and users. We would be happy to discuss our findings with you, and are looking forward to collaborating with you in responsibly addressing the risks we identified. For your information, the embargo request date for the USENIX Security Symposium is Tuesday, July 12, 2022, and the paper will be released to the public on Wednesday, August 10, 2022, as listed here:

https://www.usenix.org/sites/default/files/sec22_cfp_092821.pdf

Please note that the paper draft we are sharing is not public at this point in time. As such, we ask that you do not distribute it outside your organization.

Respectfully yours,
-Reza, Yossi, and Mojtaba

What is the expected behavior?

What went wrong?
.

Did this work before? N/A 

Chrome version: Version 97.0.4692.71 (Official Build) (arm64)  Channel: n/a
OS Version: OS X 10.15.7

## Attachments

- [paper_main.pdf](attachments/paper_main.pdf) (application/pdf, 616.1 KB)

## Timeline

### is...@oy.ne.ro (2022-01-08)

Cross-reference with Bugzilla bug
https://bugzilla.mozilla.org/show_bug.cgi?id=1749129


### [Deleted User] (2022-01-08)

[Empty comment from Monorail migration]

### is...@oy.ne.ro (2022-01-08)

Can you please cc evn@google.com ?

### dr...@chromium.org (2022-01-10)

pauljensen@ - is this something you can triage further? I'm not sure who takes care of side-channel attacks these days.

And cc'ing evn@, as requested.

[Monorail components: Privacy>Fingerprinting]

### is...@oy.ne.ro (2022-01-10)

Hi, I asked for EVN because of his important work on XSLeaks.

### is...@oy.ne.ro (2022-01-10)

Also, this is related both to the Chrome Browser and to the YouTube/GDrive sharing and embedding APIs. So two product teams at least I guess.

### [Deleted User] (2022-01-10)

[Empty comment from Monorail migration]

### is...@oy.ne.ro (2022-01-10)

To access the PoC repo:

git clone https://read_only_user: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@github.com/leakuidatorplusteam/artifacts.git
(Token expires on Sun, Apr 10 2022)


### dr...@chromium.org (2022-01-11)

[Empty comment from Monorail migration]

### mk...@google.com (2022-01-11)

Switching to clamy@ to triage, as this sounds more related to xsleaks/coop/etc than to fingerprinting (though, of course, there's overlap).

### cl...@chromium.org (2022-01-11)

Thanks for the report! I am not sure I got your repro to work - it is always telling me that I am the user name entered in the page. Could you explain a bit more what the mechanism of the attack is?

### is...@oy.ne.ro (2022-01-11)

Sure thing Camille. Thanks for stepping up and trying out the reproduction!

The user name is just cosmetics, the Youtube movie ID Is what counts. Basically the page collects a side-channel trace:
(1) when playing a video you're not allowed to load
(2) when playing a video you're surely allowed to load (i.e. it's public)
(3) when playing a video that only one person is allowed to load

Then the page compares the traces. If (3) is closer to (2) than to (1) it means our target user is viewing the page. We write more about this in §6.1 in the paper.

For your convenience I've created a few movies which are only shared with the people on this bug:
4C_hhqLUBR8 - only shared with clamy@chromium.org
HeQ3iINxbuk - only shared with evn@google.com

Tell me if it helps,
Yossi.


### [Deleted User] (2022-01-12)

Setting milestone and target because of medium severity.

For more details visit https://www.chromium.org/issue-tracking/autotriage - Your friendly Sheriffbot

### [Deleted User] (2022-01-12)

Setting Pri-1 to match security severity Medium. If this is incorrect, please reset the priority. Sheriffbot won't make this change again.

For more details visit https://www.chromium.org/issue-tracking/autotriage - Your friendly Sheriffbot

### ev...@google.com (2022-01-13)

[Empty comment from Monorail migration]

### is...@oy.ne.ro (2022-01-17)

@clamy did you have luck with the reproduction? 

### mk...@chromium.org (2022-01-21)

+aaj@, terjanq@.

### cl...@chromium.org (2022-01-21)

@isse Sorry I did not have any luck so far. I missed that the paper was included in the bug so I wasn't really sure what the attack was about (sorry, the interface is not very handy :/). Now that I have read it, I think the issue is that you only have trained the attack for a windows and mac desktop, and I have a Linux desktop (and a Mac laptop). Do you think it would be possible to train it for a Linux desktop or a Macbook Pro?

### aa...@google.com (2022-01-21)

[Empty comment from Monorail migration]

### is...@oy.ne.ro (2022-01-22)

Hi @Camille, this is quite possible. I would like to set up a videoconference with you and my graduate student Mojtaba so we can work it out together. Would that be acceptable? 

### cl...@chromium.org (2022-01-27)

[Empty comment from Monorail migration]

### [Deleted User] (2022-02-01)

[Empty comment from Monorail migration]

### [Deleted User] (2022-02-10)

clamy: Uh oh! This issue still open and hasn't been updated in the last 14 days. This is a serious vulnerability, and we want to ensure that there's progress. Could you please leave an update with the current status and any potential blockers?

If you're not the right owner for this issue, could you please remove yourself as soon as possible or help us find the right one?

If the issue is fixed or you can't reproduce it, please close the bug. If you've started working on a fix, please set the status to Started.

Thanks for your time! To disable nags, add the Disable-Nags label.

For more details visit https://www.chromium.org/issue-tracking/autotriage - Your friendly Sheriffbot

### [Deleted User] (2022-02-21)

This issue hasn't been updated in the last 30 days - please update it or consider lowering its priority.

Thanks for your time! To disable nags, add the Disable-Nags label.

For more details visit https://www.chromium.org/issue-tracking/autotriage - Your friendly Sheriffbot

### [Deleted User] (2022-03-03)

This issue hasn't been updated in the last 30 days - please update it or consider lowering its priority.

Thanks for your time! To disable nags, add the Disable-Nags label.

For more details visit https://www.chromium.org/issue-tracking/autotriage - Your friendly Sheriffbot

### [Deleted User] (2022-03-14)

This issue hasn't been updated in the last 30 days - please update it or consider lowering its priority.

Thanks for your time! To disable nags, add the Disable-Nags label.

For more details visit https://www.chromium.org/issue-tracking/autotriage - Your friendly Sheriffbot

### [Deleted User] (2022-03-24)

This issue hasn't been updated in the last 30 days - please update it or consider lowering its priority.

Thanks for your time! To disable nags, add the Disable-Nags label.

For more details visit https://www.chromium.org/issue-tracking/autotriage - Your friendly Sheriffbot

### is...@oy.ne.ro (2022-03-24)

Hi, would anybody like to pick up this bug?

### cl...@chromium.org (2022-03-25)

Sorry for the late reply. I have tried with the additional files you sent me, and I still can't get the attack to work. Basically, it seems to think that I am always the address of the privately shared video, even when I am not.

### [Deleted User] (2022-03-30)

[Empty comment from Monorail migration]

### [Deleted User] (2022-05-02)

This issue hasn't been updated in the last 30 days - please update it or consider lowering its priority.

Thanks for your time! To disable nags, add the Disable-Nags label.

For more details visit https://www.chromium.org/issue-tracking/autotriage - Your friendly Sheriffbot

### cl...@chromium.org (2022-05-03)

Sorry I have been OOO due to being sick and wasn't able to make progress on reproduction. Since I have some vacation time planned, I am going to reassign it to someone else so they can make progress. @titouan: could you have a look at this one? I have some Linux specific files in an email that I can share with you.

### is...@oy.ne.ro (2022-05-05)

An update on this: Our paper describing targeted deanonymization attacks was accepted for publication in the 2022 USENIX Security Symposium (see initial post in this thread). The embargo request date for the USENIX Security Symposium is Tuesday, July 12, 2022 (67 days), and the paper will be released to the public on Wednesday, August 10, 2022 (95 days), as listed here:

https://www.usenix.org/sites/default/files/sec22_cfp_092821.pdf


### ti...@chromium.org (2022-05-09)

I took a stab at reproduction and replied on the email thread.

### ti...@chromium.org (2022-05-17)

For those following along here, I've been exchanging emails with the reporters. So far, I've not been able to reproduce the attack reliably on either my Linux desktop or laptop.

### ti...@chromium.org (2022-05-20)

Alright, the attack reproduces! The online-only version (without a pre-trained ML model) needed a small tweak to the distance function used to compare cache traces, and is a bit noisy, but it works ~90% of the time.

Because the attack works on popups, SameSite cookies and the third party cookie deprecation do not help. The reporters suggest adding a Fetch Metadata header to requests indicating whether or not the target environment is vulnerable to this kind of attack: https://github.com/w3c/webappsec-fetch-metadata/issues/83. This would allow large websites that allow sharing resources with individual accounts to decide how to respond. At the very least, it would offer web developers a tool to mitigate this attack.

Artur, how interested would your team be in deploying a mitigation for this attack to google properties? I would also be curious to hear from Youtube folks about whether they would make use of such a mechanism. Do you know folks there that could participate in this conversation?

### [Deleted User] (2022-05-25)

[Empty comment from Monorail migration]

### aa...@google.com (2022-05-27)

My gut feeling is that web developers are quite unlikely to take action to mitigate a hardware-level attack caused by side channels present in a lower layer on some system configurations. We've been working on educating developers about hardware issues in order to get them to adopt web-level security features such as COOP, CORP, Fetch Metadata, etc. (https://www.w3.org/TR/post-spectre-webdev/) but these features at least offer more general protections that developers can reason about (e.g. COOP enforces process separation in most browsers, but it also has web-observable side effects understandable to web developers, which offer protections from a number of XS-leaks). 

In this case, I think that making the browser self-identify as running on a system vulnerable to the side channel described in the paper would not be actionable for most developers; or, rather, the complexity and user-facing impact of enabling protections (e.g. blocking requests) likely outweigh the security benefits of acting upon this information.

From my perspective, defenses against issues like this one would probably need to be implemented in web browsers by default in order to be successful; I somewhat doubt that requiring individual application owners to opt in would get us a lot of mileage here.

### en...@google.com (2022-05-27)

[Empty comment from Monorail migration]

### en...@google.com (2022-05-30)

[Empty comment from Monorail migration]

### is...@oy.ne.ro (2022-06-02)

Hi, @titouan, can you kindly cc kkaoudis@twitter.com


### ti...@chromium.org (2022-06-02)

Not sure what the policy for such security issues is wrt cc-ing people from outside the chromium org. Why would you like them to be cc-ed?

### is...@oy.ne.ro (2022-06-05)

Hi Titouan, I'm requesting to add people from Twitter and Webkit to the bug to help coordinate the response. Is there a better place to do this than the Chromium bug? Let me know.

Also, please cc my co-authors as well:

crix@njit.edu
mz334@njit.edu

And another Webkit developer:

john.wilander@gmail.com


### is...@oy.ne.ro (2022-06-24)

Hi, can we have an update on the status of this bug? Also, can you verify that my co-authors can access it?

Thanks!

### ti...@chromium.org (2022-06-24)

I'm out on leave. It's unclear to me what our policies are around sharing restricted security issues with other organizations. Handing this off to clamy@ for followup and triage.

### wf...@chromium.org (2022-07-14)

[Empty comment from Monorail migration]

### dc...@chromium.org (2022-07-14)

[Empty comment from Monorail migration]

### dc...@chromium.org (2022-07-18)

[Empty comment from Monorail migration]

### [Deleted User] (2022-08-03)

[Empty comment from Monorail migration]

### [Deleted User] (2022-09-07)

This issue hasn't been updated in the last 30 days - please update it or consider lowering its priority.

Thanks for your time! To disable nags, add the Disable-Nags label.

For more details visit https://www.chromium.org/issue-tracking/autotriage - Your friendly Sheriffbot

### [Deleted User] (2022-09-19)

This issue hasn't been updated in the last 30 days - please update it or consider lowering its priority.

Thanks for your time! To disable nags, add the Disable-Nags label.

For more details visit https://www.chromium.org/issue-tracking/autotriage - Your friendly Sheriffbot

### [Deleted User] (2022-09-28)

[Empty comment from Monorail migration]

### [Deleted User] (2022-10-31)

This issue hasn't been updated in the last 30 days - please update it or consider lowering its priority.

Thanks for your time! To disable nags, add the Disable-Nags label.

For more details visit https://www.chromium.org/issue-tracking/autotriage - Your friendly Sheriffbot

### [Deleted User] (2022-11-09)

This issue hasn't been updated in the last 30 days - please update it or consider lowering its priority.

Thanks for your time! To disable nags, add the Disable-Nags label.

For more details visit https://www.chromium.org/issue-tracking/autotriage - Your friendly Sheriffbot

### ad...@google.com (2022-11-23)

[security marshal]

cc'ing co-authors is fine so I'm going ahead and doing that. It's also OK to cc other folks who will be involved in co-ordinating an industry wide fix for a cross-browser security problem. I don't know if that's the case here, so I'm not ccing additional folks, but it's OK to do so if that's the case.

As to how to move this forward: clamy@ do you have a plan here, given the (highly believable) statements in https://crbug.com/chromium/1285604#c38 that we wouldn't be able to motivate a change in the web development community?

### cl...@chromium.org (2022-11-24)

@adetaylor: as explained above, I don't think that this can be addressed with changes to the Web Platform. Additionally, this XSite-Leak is lesser priority for us to fix compared to other ones. However, I expect that it will become higher priority after 3rd party cookie deprecation + storage partitioning + more COOP adoption. In that case, we might start to look at whether we can have lower level mitigations, like maybe flushing the cache when needed or maybe trying to identify that the page is misbehaving and doing an intervention in that case. This require a bit of research on our part, and we don't have time to do it right now.

### ad...@google.com (2022-11-24)

OK - thanks for outlining the next steps. You can expect occasional pings from security marshals because of course we do aim to keep all (≥ medium severity) security bugs moving forward, and bugs show up in a scary red colour on the dashboard if nothing has happened for a while.

### [Deleted User] (2022-11-30)

[Empty comment from Monorail migration]

### [Deleted User] (2023-02-08)

[Empty comment from Monorail migration]

### ad...@google.com (2023-02-16)

(auto-cc on security bug)

### [Deleted User] (2023-04-05)

[Empty comment from Monorail migration]

### [Deleted User] (2023-05-31)

[Empty comment from Monorail migration]

### is...@oy.ne.ro (2023-06-01)

Hi, the last human activity on this bug was 7 months ago, and the paper and presentation are available since last November, including PoC code:

https://www.usenix.org/conference/usenixsecurity22/presentation/zaheri

https://github.com/leakuidatorplusteam/artifacts

It was also covered by Wired:

https://www.wired.com/story/web-deanonymization-side-channel-attack-njit/

Considering the fact that the attack is public knowledge and that there seems to be no motion on the bug, might it be in the public interest to remove the "Restrict-View-SecurityTeam" flag?

@adetaylor what is your policy on this?

### aj...@google.com (2023-06-01)

Bug is public so making public.

### aj...@google.com (2023-06-01)

Updating title.

### [Deleted User] (2023-08-16)

[Empty comment from Monorail migration]

### [Deleted User] (2023-10-11)

[Empty comment from Monorail migration]

### [Deleted User] (2023-12-06)

[Empty comment from Monorail migration]

### ha...@google.com (2024-01-09)

[Empty comment from Monorail migration]

### ha...@google.com (2024-01-09)

[Empty comment from Monorail migration]

### ha...@google.com (2024-01-09)

[Empty comment from Monorail migration]

### ha...@google.com (2024-01-09)

[Empty comment from Monorail migration]

### ha...@google.com (2024-01-09)

[Empty comment from Monorail migration]

### ha...@google.com (2024-01-09)

[Empty comment from Monorail migration]

### ha...@google.com (2024-01-09)

[Empty comment from Monorail migration]

### ha...@google.com (2024-01-09)

[Empty comment from Monorail migration]

### ha...@google.com (2024-01-09)

[Empty comment from Monorail migration]

### ha...@google.com (2024-01-09)

[Empty comment from Monorail migration]

### ha...@google.com (2024-01-09)

[Empty comment from Monorail migration]

### ha...@google.com (2024-01-09)

[Empty comment from Monorail migration]

### ha...@google.com (2024-01-09)

[Empty comment from Monorail migration]

### ha...@google.com (2024-01-09)

[Empty comment from Monorail migration]

### [Deleted User] (2024-01-10)

[Empty comment from Monorail migration]

### ha...@google.com (2024-01-11)

[Empty comment from Monorail migration]

### is...@google.com (2024-01-11)

This issue was migrated from crbug.com/chromium/1285604?no_tracker_redirect=1

[Monorail mergedwith: crbug.com/chromium/1286107]
[Monorail components added to Component Tags custom field.]

### pe...@google.com (2024-10-26)

clamy: Uh oh! This issue still open and hasn't been updated in the last 701 days. This is a serious vulnerability, and we want to ensure that there's progress. Could you please leave an update with the current status and any potential blockers?

If you're not the right owner for this issue, could you please remove yourself as soon as possible or help us find the right one?

If the issue is fixed or you can't reproduce it, please close the bug. If you've started working on a fix, please set the status to Started.

Thanks for your time! To disable nags, add Disable-Nags (case sensitive) to the Chromium Labels custom field.

### pe...@google.com (2024-11-10)

clamy: Uh oh! This issue still open and hasn't been updated in the last 716 days. This is a serious vulnerability, and we want to ensure that there's progress. Could you please leave an update with the current status and any potential blockers?

If you're not the right owner for this issue, could you please remove yourself as soon as possible or help us find the right one?

If the issue is fixed or you can't reproduce it, please close the bug. If you've started working on a fix, please set the status to Started.

Thanks for your time! To disable nags, add Disable-Nags (case sensitive) to the Chromium Labels custom field.

### cr...@njit.edu (2024-11-10)

As far as I can tell, this is still a concern, as it's still possible to execute the attack in Chrome.

### aj...@google.com (2025-07-28)

Paper has been published so this should be public.

### is...@oy.ne.ro (2026-02-18)

cross-ref: crbug.com/485174279

### pb...@google.com (2026-06-03)

Bulk Priority Update: This bug has been reprioritized from P1 to P2 to align with Chromium's SLOs for long standing in Chrome issues and added to the Chrome-Debt-Management-Transfer hotlist.

If you believe this issue remains a true P1 (requires weekly updates and will be fixed within 4 weeks), please reprioritize it back to P1. Otherwise, no action is needed. 
[See the recent chromium-dev announcement for full context] (https://groups.google.com/a/chromium.org/g/chromium-dev/c/zlO-4K8o-_8/m/htUZKTpkCgAJ?e=48417069)

### pb...@google.com (2026-06-03)

Apologies for the noise (please ignore the previous comment), and thanks to cthomp@ for flagging this. The priority change was an error caused by a bulk-move script that accidentally included vulnerability bugs. I am reverting the change and moving this bug back to P1 now.

### sp...@google.com (2026-11-29)

*NOTE: This is an automatically generated email*

Hello,

Chrome Vulnerability Rewards Program (VRP) Panel has decided to issue a reward of
**$1000.00** for your report. Congratulations!

Rationale for this decision:

Hi! To get through our large backlog quickly, we are issuing a one-time-only reward for bugs in our backlog that are still unfixed. Thank you for your contribution!

Important payment guidance:

- **Legacy**: If you aren't already registered with Google as a supplier,
  [p2p-vrp@google.com](mailto:p2p-vrp@google.com) will reach out to you. If you have registered in the
  past, no need to repeat the process – you can sit back and relax, and we
  will process the payment soon.
  
  If you have any payment related requests, please direct them to
  [p2p-vrp@google.com](mailto:p2p-vrp@google.com). Please remember to include the subject of this email and
  the email address that the report was sent from.

Thank you for your efforts and helping us make Chrome more secure for all users!

Cheers,
Chrome VRP Panel Bot

P.S. One other thing we'd like to mention:

- Please do NOT publicly disclose details until a fix has been released to all
  our users. Early public disclosure may cancel the provisional reward. Also,
  please be considerate about disclosure when the bug affects a core library
  that may be used by other products. Please do NOT share this information
  with third parties who are not directly involved in fixing the bug. Doing so
  may cancel the provisional reward. Please be honest if you have already
  disclosed anything publicly or to third parties. Lastly, we understand that
  some of you are not interested in money. We offer the option to donate your
  reward to an eligible charity. Any rewards that are unclaimed after 12
  months will be donated to a charity of our choosing.

Please contact [security-vrp@chromium.org](mailto:security-vrp@chromium.org) with any questions.

---
*Data from [Chromium Issue Tracker](https://issues.chromium.org/issues/40058436)*

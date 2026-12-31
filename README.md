# Ask to Play

**One line of code that helps musicians ask each other to play.** It's free, for any music organization with a member directory.

A bare "want to play sometime?" from a stranger is hard to answer. This adds a choice above the message box your directory already has:

- **Ask to play:** five short questions take the place of the box: what you play, the piece, when and where, a link to your playing, and an optional note. The player who is asked gets everything they need to say yes.
- **Write a message:** your usual message box, for a hello or anything else. It needs no link, and the message goes out just as it was typed.

![The message box before, the choice and the five questions after, the email the player gets, and the usual box when a member chooses to write a message](screenshot.png)

Your own form still sends the message. Everything happens on the member's screen, so nothing is sent anywhere else.

Made by [Rhapsodate](https://rhapsodate.com/?utm_source=github&utm_campaign=ask-to-play), a free website for classical music lovers: concerts in 15 US cities, and [people to play chamber music with](https://rhapsodate.com/find-chamber-music-partners?utm_source=github&utm_campaign=ask-to-play).

## Add it to your site

1. Put [`ask-to-play.js`](ask-to-play.js) on your site.
2. Paste this line once, under the message form, in the template used for every player's page:

   ```html
   <script async src="/ask-to-play.js" data-message="#message"></script>
   ```

3. Change `#message` to match your own message box (any CSS selector works).
4. Send yourself a request and an ordinary message to check them.

Your form stays as it is. "Ask to play" shows first, members can switch at any time, and what they typed is kept. The questions borrow your form's style. If the file can't load, members see your usual message box, and deleting the line brings it back.

## What it needs

An ordinary web form with a text box for the message and a Send button. It works with or without WordPress. It doesn't work with rich text editors, or with buttons that send a message without submitting a form.

## What the player gets

From "Ask to play":

```
Would you like to play with me?

I play: Cello, advanced
Piece: Brahms, Piano Quartet in G minor
When and where: A Sunday in January, in Midtown
Watch me play: https://youtube.com/watch?v=example

We have a violinist and a pianist.

--
Sent with Rhapsodate. Meeting someone new? Choose a public place, such as a practice room.
```

An ordinary message arrives as it always has, with nothing added.

In "Ask to play", links must go to YouTube, Instagram, TikTok, Facebook, Rednote or Bilibili. The checks run in the browser, so keep your own protection against spam. It's made for adults: don't use it in a directory that lists anyone under 18.

## Help and changes

Using it, or found a problem? [Open an issue](../../issues) or write to support@rhapsodate.com. We'd love to know which organizations use it. Please report a security problem by email, not in an issue.

To run the tests (Node 20 or later): `node --test`

## License

MIT. You can use it, change it and share it for free, as long as you keep the license notice. We'd be grateful if you keep "Sent with Rhapsodate" too. The Rhapsodate name and logo aren't part of the license.

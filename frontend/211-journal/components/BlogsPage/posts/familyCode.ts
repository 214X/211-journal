import type { Locale } from "@/i18n/getContent";
import { getChatClass } from "./chatCode";
import { getSetup, messageNotes } from "./messageCode";

/* The family of messages in the OOP post: Message becomes the base class,
   and the text, photo and voice messages derive from it. */

/* the comments inside the shown code follow the page's language */
const notes = {
    tr: {
        sentAt: "ortak: her mesajın bir gönderilme anı var",
        seen: "ortak: her mesaj ya görülmüştür ya görülmemiştir",
        family: "yalnızca aile sorabilir, zamanı değiştiremez",
        inherited: "Message sınıfından gelen method",
        photo: "kural: noktalar satırları tam doldurmalı",
        rate: "mikrofon sesi saniyede 8000 kez ölçer",
        voice: "kural: boş olamaz, 5 dakikayı geçemez",
        small: "2x2 küçük bir fotoğraf",
        fromBase: "Message sınıfından geldi",
        onlyPhoto: "2, yalnızca fotoğrafta var",
        onlyText: "yalnızca metin mesajında var",
        seenResult: "1, yani görüldü",
    },
    en: {
        sentAt: "common: every message has a moment it was sent",
        seen: "common: every message is either seen or not",
        family: "only the family can ask, it can't change the time",
        inherited: "a method that comes from Message",
        photo: "rule: the dots must fill the rows completely",
        rate: "the microphone measures the sound 8000 times a second",
        voice: "rule: not empty, at most 5 minutes",
        small: "a small 2x2 photo",
        fromBase: "comes from Message",
        onlyPhoto: "2, only photos have it",
        onlyText: "only text messages have it",
        seenResult: "1, so it was seen",
    },
};

export function getFamilyCode(locale: Locale) {
    const t = notes[locale];
    const m = messageNotes[locale];

    const base = `class Message {
private:
    // ${t.sentAt}
    Time sentAt;

    // ${t.seen}
    bool seen = false;

protected:
    // ${t.family}
    bool olderThan(minutes limit) {
        return now() - sentAt > limit;
    }

public:
    Message() {
        sentAt = now();
    }

    void markAsSeen() {
        seen = true;
    }

    bool isSeen() {
        return seen;
    }
};`;

    const text = `class TextMessage : public Message {
private:
    string text;

    // ${m.valid}
    bool isValid(string newText) {
        return !newText.empty() && newText.length() <= 500;
    }

public:
    TextMessage(string newText) {
        if (!isValid(newText)) {
            throw invalid_argument("Invalid message");
        }

        text = newText;
    }

    bool edit(string newText) {
        // ${t.inherited}
        if (olderThan(15min)) return false;

        if (!isValid(newText)) return false;

        text = newText;
        return true;
    }

    string getText() {
        return text;
    }
};`;

    const photo = `struct Color {
    unsigned char red, green, blue;
};

class PhotoMessage : public Message {
private:
    vector<Color> pixels;
    int width;

public:
    // ${t.photo}
    PhotoMessage(vector<Color> newPixels, int newWidth) {
        if (newPixels.empty() || newWidth <= 0 || newPixels.size() % newWidth != 0) {
            throw invalid_argument("Invalid photo");
        }

        pixels = newPixels;
        width = newWidth;
    }

    int getWidth() {
        return width;
    }

    int getHeight() {
        return pixels.size() / width;
    }
};`;

    const voice = `// ${t.rate}
const int samplesPerSecond = 8000;

class VoiceMessage : public Message {
private:
    vector<short> samples;

public:
    // ${t.voice}
    VoiceMessage(vector<short> newSamples) {
        if (newSamples.empty() || newSamples.size() > 300 * samplesPerSecond) {
            throw invalid_argument("Invalid recording");
        }

        samples = newSamples;
    }

    int getSeconds() {
        return samples.size() / samplesPerSecond;
    }
};`;

    const calls = [
        ["photo.markAsSeen();", t.fromBase],
        ["photo.getHeight();", t.onlyPhoto],
        [`text.edit("${m.longHello}");`, t.onlyText],
        [`photo.edit("${m.hello}");`, m.noCompile],
    ];

    // the greeting's length changes with the language, the notes still line up
    const noteColumn = Math.max(...calls.map(([call]) => call.length)) + 3;

    const use = `Color red = {255, 0, 0};
Color white = {255, 255, 255};

// ${t.small}
PhotoMessage photo({red, white, white, red}, 2);
TextMessage text("${m.hello}");

${calls.map(([call, note]) => `${call.padEnd(noteColumn)}// ${note}`).join("\n")}`;

    const main = `int main() {
    Chat chat;
    chat.send("${m.hello}");

    Color red = {255, 0, 0};
    Color white = {255, 255, 255};

    PhotoMessage photo({red, white, white, red}, 2);
    photo.markAsSeen();
    cout << photo.isSeen() << endl;   // ${t.seenResult}
}`;

    const setup = getSetup(locale, ["chrono", "iostream", "stdexcept", "string", "vector"]);
    const { outside, inside } = getChatClass(locale, "TextMessage");

    return { base, text, photo, voice, use, whole: [setup, base, text, photo, voice, outside, inside, main].join("\n\n") };
}

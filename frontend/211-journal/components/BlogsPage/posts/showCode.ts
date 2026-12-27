import type { Locale } from "@/i18n/getContent";
import { chatNotes } from "./chatCode";
import { getFamilyCode } from "./familyCode";
import { getSetup, lineCount, messageNotes } from "./messageCode";

/* The last step of the messaging app in the OOP post: every message packs and shows itself,
   so one chat holds all of them. The methods shown one by one are added to the classes of familyCode. */

/* the comments inside the shown code follow the page's language */
const notes = {
    tr: {
        requests: "her mesaj yapabilmeli, nasıl yapacağını kendisi bilir",
        rowFull: "satır doldu, alttakine geç",
        sample: "her ölçüm iki parça halinde gider",
        encrypt: "encrypt aynı kaldı",
        upload: "taklit: sunucuya göndermek yerine boyutunu yazar",
    },
    en: {
        requests: "every message must be able to do these, and knows how by itself",
        rowFull: "the row is full, go on to the next one",
        sample: "every measurement goes in two pieces",
        encrypt: "encrypt stays the same",
        upload: "stand-in: prints the size instead of sending to a server",
    },
};

/** Adds methods to the end of a class. */
function addMethods(classCode: string, methods: string) {
    const indented = methods.replace(/^(?=.)/gm, "    ");
    return classCode.replace(/\n\};$/, `\n\n${indented}\n};`);
}

export function getShowCode(locale: Locale) {
    const t = notes[locale];
    const c = chatNotes[locale];
    const family = getFamilyCode(locale);

    const requests = `// ${t.requests}
virtual string pack() = 0;
virtual void show() = 0;`;

    const text = `string pack() override {
    return text;
}

void show() override {
    cout << text << endl;
}`;

    const photo = `string pack() override {
    string data;
    for (Color dot : pixels) {
        data += {char(dot.red), char(dot.green), char(dot.blue)};
    }
    return data;
}

void show() override {
    int column = 0;
    for (Color dot : pixels) {
        bool bright = dot.red + dot.green + dot.blue > 380;
        cout << (bright ? "." : "#");

        // ${t.rowFull}
        if (++column % width == 0) cout << endl;
    }
}`;

    const voice = `string pack() override {
    string data;
    for (short sample : samples) {
        // ${t.sample}
        data += {char(sample >> 8), char(sample)};
    }
    return data;
}

void show() override {
    cout << "> ------ " << getSeconds() << " s" << endl;
}`;

    const outside = `class Chat {
public:
    bool send(Message* message) {
        string locked = encrypt(message->pack());

        // ${c.retry}
        for (int i = 0; i < 3; i++) {
            if (upload(locked)) {
                messages.push_back(message);
                return true;
            }
        }

        return false;
    }

    void show() {
        for (Message* message : messages) {
            message->show();
        }
    }`;

    const list = `private:
    vector<Message*> messages;`;

    const encrypt = `    // ${c.encrypt}
    string encrypt(string plain) {
        for (char& letter : plain) letter++;
        return plain;
    }`;

    const upload = `    // ${t.upload}
    bool upload(string data) {
        cout << "Server: " << data.size() << " bytes" << endl;
        return true;
    }
};`;

    const use = `chat.send(&text);
chat.send(&photo);
chat.send(&voice);

chat.show();`;

    const output = `${messageNotes[locale].hello}
.#.#.
#####
.###.
..#..
> ------ 3 s`;

    const main = `int main() {
    Color red = {255, 0, 0};
    Color white = {255, 255, 255};

    vector<Color> heart = {
        white, red,   white, red,   white,
        red,   red,   red,   red,   red,
        white, red,   red,   red,   white,
        white, white, red,   white, white,
    };
    vector<short> recording(3 * samplesPerSecond);

    TextMessage text("${messageNotes[locale].hello}");
    PhotoMessage photo(heart, 5);
    VoiceMessage voice(recording);

    Chat chat;
    chat.send(&text);
    chat.send(&photo);
    chat.send(&voice);

    chat.show();
}`;

    return {
        requests,
        text,
        photo,
        voice,
        outside,
        inside: [list, `    // ${t.encrypt}`, upload].join("\n\n"),
        insideLine: lineCount(outside) + 2,   // goes on from the piece before, past the empty line between them
        use,
        output,
        whole: [
            getSetup(locale, ["chrono", "iostream", "stdexcept", "string", "vector"]),
            addMethods(family.base, requests),
            addMethods(family.text, text),
            addMethods(family.photo, photo),
            addMethods(family.voice, voice),
            outside, list, encrypt, upload, main,
        ].join("\n\n"),
    };
}

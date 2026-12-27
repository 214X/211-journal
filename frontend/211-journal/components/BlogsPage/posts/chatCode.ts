import type { Locale } from "@/i18n/getContent";
import { getMessageCode, getSetup, lineCount } from "./messageCode";

/* The Chat class of the OOP post, built on top of the Message class. Shown in pieces, then as a whole program. */

/* the comments inside the shown code follow the page's language */
export const chatNotes = {
    tr: {
        hello: "Selam",
        sent: "gönderildi",
        notSent: "gönderilemedi, kullanıcıya haber ver",
        result: "sonucu bildirir, gitti mi gitmedi mi",
        retry: "bağlantı koparsa en fazla 3 kez dener",
        encrypt: "taklit: her harfi bir sonrakine kaydırır",
        upload: "taklit: sunucuya göndermek yerine ekrana yazar",
    },
    en: {
        hello: "Hi",
        sent: "sent",
        notSent: "not sent, let the user know",
        result: "reports the result, sent or not",
        retry: "tries at most 3 times if the connection drops",
        encrypt: "stand-in: shifts every letter to the next one",
        upload: "stand-in: prints to the screen instead of sending to a server",
    },
};

/** The class in its two pieces. The messages it holds become TextMessage once Message turns into a base class. */
export function getChatClass(locale: Locale, messageType: "Message" | "TextMessage") {
    const t = chatNotes[locale];

    const outside = `class Chat {
public:
    // ${t.result}
    bool send(string text) {
        ${messageType} message(text);
        string locked = encrypt(message.getText());

        // ${t.retry}
        for (int i = 0; i < 3; i++) {
            if (upload(locked)) {
                messages.push_back(message);
                return true;
            }
        }

        return false;
    }`;

    const inside = `private:
    vector<${messageType}> messages;

    // ${t.encrypt}
    string encrypt(string plain) {
        for (char& letter : plain) letter++;
        return plain;
    }

    // ${t.upload}
    bool upload(string data) {
        cout << "Server: " << data << endl;
        return true;
    }
};`;

    return { outside, inside };
}

export function getChatCode(locale: Locale) {
    const t = chatNotes[locale];
    const { outside, inside } = getChatClass(locale, "Message");

    const use = `Chat chat;

if (chat.send("${t.hello}")) {
    // ${t.sent}
} else {
    // ${t.notSent}
}`;

    const main = `int main() {
    Chat chat;
    chat.send("${t.hello}");
}`;

    const setup = getSetup(locale, ["chrono", "iostream", "stdexcept", "string", "vector"]);

    return {
        use,
        outside,
        inside,
        insideLine: lineCount(outside) + 2,   // goes on from the piece before, past the empty line between them
        whole: [setup, getMessageCode(locale).messageClass, outside, inside, main].join("\n\n"),
    };
}

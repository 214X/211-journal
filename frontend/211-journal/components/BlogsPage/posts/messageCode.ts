import type { Locale } from "@/i18n/getContent";

/* The Message class of the OOP post. The post explains it piece by piece,
   and the whole program is those same pieces joined together. */

/* the comments inside the shown code: the reader reads them, so they follow the page's language */
export const messageNotes = {
    tr: {
        std: "kod kısa kalsın diye, büyük projelerde genelde kaçınılır",
        time: "zamanla ilgili uzun isimleri kısaltıyoruz",
        wall: "duvarın arkası, yalnızca sınıfın kendisi ulaşır",
        valid: "kural: boş olamaz, 500 karakteri geçemez",
        create: "kurala uymayan mesaj hiç oluşmaz",
        late: "kural: 15 dakikadan sonra düzenlenemez",
        check: "yeni metin de aynı kurala uymalı",
        read: "metni okutur ama değiştirtmez",
        hello: "Selam",
        longHello: "Selam, nasılsın?",
        noCompile: "derlenmez",
    },
    en: {
        std: "keeps the code short, large projects usually avoid it",
        time: "shortens the long names related to time",
        wall: "behind the wall, only the class itself gets here",
        valid: "rule: not empty, at most 500 characters",
        create: "a message that breaks the rule is never created",
        late: "rule: no editing after 15 minutes",
        check: "the new text must follow the same rule",
        read: "lets others read the text, not change it",
        hello: "Hi",
        longHello: "Hi, how are you?",
        noCompile: "does not compile",
    },
};

export const lineCount = (code: string) => code.split("\n").length;

/** What a whole program needs before its classes. */
export function getSetup(locale: Locale, headers: string[]) {
    const t = messageNotes[locale];

    return `${headers.map((name) => `#include <${name}>`).join("\n")}

// ${t.std}
using namespace std;
using namespace std::chrono;

// ${t.time}
using Time = steady_clock::time_point;

Time now() {
    return steady_clock::now();
}`;
}

export function getMessageCode(locale: Locale) {
    const t = messageNotes[locale];

    const data = `class Message {
private:
    // ${t.wall}
    string text;
    Time sentAt;

    // ${t.valid}
    bool isValid(string newText) {
        return !newText.empty() && newText.length() <= 500;
    }`;

    const create = `public:
    // ${t.create}
    Message(string newText) {
        if (!isValid(newText)) {
            throw invalid_argument("Invalid message");
        }

        text = newText;
        sentAt = now();
    }`;

    const edit = `    bool edit(string newText) {
        // ${t.late}
        if (now() - sentAt > 15min) return false;

        // ${t.check}
        if (!isValid(newText)) return false;

        text = newText;
        return true;
    }

    // ${t.read}
    string getText() {
        return text;
    }
};`;

    const use = `Message message("${t.hello}");

message.edit("${t.longHello}");   // true
message.edit("");                   // false
message.text = "";                  // ${t.noCompile}`;

    // the pieces are one class, so each one's line numbers go on from the piece before, past the empty line between them
    const createLine = lineCount(data) + 2;
    const editLine = createLine + lineCount(create) + 1;

    const messageClass = [data, create, edit].join("\n\n");
    const setup = getSetup(locale, ["chrono", "stdexcept", "string"]);

    return { data, create, createLine, edit, editLine, use, messageClass, whole: [setup, messageClass].join("\n\n") };
}

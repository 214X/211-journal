import type { Post, PostProps } from "../types";
import { PostPage, PostHeader, PostBody, Heading, SubHeading, KeySentence, CodeWords, Underline, RedWords, NextSection, ExternalLink, Code, Table, List, Foldable } from "../PostPage/PostPage";
import CapsuleScene from "../CapsuleScene/CapsuleScene";
import VehicleScene from "../VehicleScene/VehicleScene";
import DoorScene from "../DoorScene/DoorScene";
import CodeBlock from "../CodeBlock/CodeBlock";
import { getMessageCode } from "./messageCode";
import { getChatCode } from "./chatCode";
import { getFamilyCode } from "./familyCode";
import { getShowCode } from "./showCode";

export const fourPrinciplesOfOop: Post = {
    slug: "four-principles-of-oop",
    date: "2026-12-26",
    title: {
        tr: "Nedir Bu OOP’nin 4 Temel Prensibi?",
        en: "What Are the 4 Principles of OOP?",
    },
    Page: FourPrinciplesOfOop,
};

/* each word links to the heading with that id */
const principles = [
    { word: "Encapsulation", section: "encapsulation" },
    { word: "Abstraction", section: "abstraction" },
    { word: "Inheritance", section: "inheritance" },
    { word: "Polymorphism", section: "polymorphism" },
];

/* who can reach a member: the class itself, the classes derived from it, the code outside */
const access = [
    { word: "private", open: [true, false, false] },
    { word: "protected", open: [true, true, false] },
    { word: "public", open: [true, true, true] },
];

function AccessTable({ head, yes, no }: { head: string[]; yes: string; no: string }) {
    return (
        <Table
            head={head}
            rows={access.map(({ word, open }) => [
                <Code key={word}>{word}</Code>,
                ...open.map((can, i) => <span key={i} role="img" aria-label={can ? yes : no}>{can ? "✓" : "✗"}</span>),
            ])}
        />
    );
}

function FourPrinciplesOfOop({ locale }: PostProps) {
    const message = getMessageCode(locale);
    const chat = getChatCode(locale);
    const family = getFamilyCode(locale);
    const show = getShowCode(locale);

    return (
        <PostPage tableOfContents>
            <PostHeader post={fourPrinciplesOfOop} locale={locale} />
            <PostBody>
                {locale === "tr" ? (
                    <>
                        <p><ExternalLink href="https://tr.wikipedia.org/wiki/Yordamsal_programlama">Procedural programming</ExternalLink> yaklaşımı uzun süre birçok projede kullanılmış olsa da, yazılımcıların geliştirdiği projelerin kapsamı büyüdükçe veri bütünlüğünü korumak ve verilerle o verileri işleyen işlevler arasındaki bağlantıyı yönetmek giderek zorlaşmaya başladı. Aynı veriye kodun birçok farklı yerinden müdahale edilebildiği için, bir hatanın kaynağını bulmak bazen o hatayı düzeltmekten daha uzun sürüyor, bir yerde yapılan küçük bir değişiklik hiç beklenmedik başka bir yeri bozabiliyordu. <ExternalLink href="https://tr.wikipedia.org/wiki/Nesne_y%C3%B6nelimli_programlama">Nesne Yönelimli Programlama</ExternalLink>’nın (OOP) temelleri ise 1960’lı yıllarda, aslında gerçek hayattaki sistemleri simüle etmek için geliştirilen Simula 67 isimli programlama dili ile atılmıştı. Projeler büyüdükçe bu yaklaşım da giderek yaygınlaştı.</p>

                        <p>OOP, procedural programming’den farklı olarak veriyi ve onu işleyen işlevleri dağınık bir halde tutmak yerine, programcılara ikisini aynı yapı içinde toplama ve yönetebilme imkanı sundu. Bu sayede yazılımları kontrol etmek kolaylaşmış olsa da, OOP’yi daha etkin kullanabilmek için dünyanın farklı yerlerinde farklı insanlar kendilerince farklı fikirler geliştirdi. <Underline>Bu fikirler zamanla belli başlıklar altında toplandı ve programlama dünyasında 4 temel prensip olarak kalıplaştı:</Underline></p>

                        <CodeWords words={principles} />

                        <p>Her biri farklı bir soruna çözüm getirse de <RedWords>hepsinin amacı aynı: yazılım büyüse bile onu anlaşılır ve değiştirilebilir tutmak</RedWords>. İşte bu yazıda sizlerle beraber C++ dilinde küçük bir mesajlaşma uygulaması yazacağız ve bu 4 temel prensibi de bu uygulama üzerinden daha detaylı inceleyeceğiz.</p>

                        <Heading id="encapsulation">Encapsulation</Heading>

                        <p>Bir programdaki verilerin uyması gereken kurallar vardır. Bir değer belli bir aralığın dışına çıkmamalı, biri değiştiğinde diğeri de onunla beraber değişmelidir. Veri ortada, herkesin ulaşabileceği bir yerde durduğunda ise bu kuralları koruyan hiçbir şey yoktur ve ciddi sorunlar da tam olarak burada başlar. Kodun herhangi bir yeri kuralları hiçe sayıp veriyi istediği gibi değiştirebilir ve program buna itiraz bile etmez.</p>

                        <p>Asıl tehlikeli olan da bu sessizliktir. Veri bozulduğu anda çoğu zaman hiçbir şey olmaz. Program yanlış veriyle çalışmaya devam eder, hata ise çok daha sonra, bambaşka bir yerde karşınıza çıkar. O noktada sorunun kaynağını bulmak için veriye dokunan her yere tek tek bakmanız gerekir. Proje büyüdükçe bu yerlerin sayısı da artar ve bir süre sonra verinin doğru olduğundan kimse emin olamaz.</p>

                        <SubHeading>Veriyi kapsüle almak</SubHeading>

                        <p>Encapsulation, yani kapsülleme, çözümü adında taşır ve veriyi ortada bırakmak yerine bir kapsülün içine koyar. Bu kapsülün içinde veriyle beraber onu değiştirebilen işlevler de bulunur ve veriye yalnızca onlar dokunabilir. Dışarıdaki kod kapsülün içine uzanamaz, sadece ondan bir şey yapmasını isteyebilir. Kapsül de bu isteği kendi kurallarına göre kabul eder ya da reddeder.</p>

                        <KeySentence>“Veriyi kurallarıyla birlikte saklarım, uymayanı içeri almam.”</KeySentence>

                        <CapsuleScene locale={locale} />

                        <SubHeading>Duvarı ve kapıyı kurmak</SubHeading>

                        <p>Peki bu kapsülü kodda nasıl oluştururuz? C++ dilinde kapsülümüz bir <Code>class</Code> olur. Korumak istediğimiz veriyi ve o veriyle çalışan işlevleri bu sınıfın üyeleri olarak tanımlarız. Bir sınıfa ait işlevlere method denir, yazının devamında biz de böyle diyeceğiz.</p>

                        <p>Veriyle methodları bir araya getirmek kapsülü oluşturur ama henüz korumaz. Hangi üyeye nereden ulaşılabileceğini de söylememiz gerekir. Bunu erişim belirleyicilerle yaparız. <Code>private</Code> kapsülün duvarıdır, arkasındaki üyelere yalnızca sınıfın kendisi ulaşabilir. <Code>public</Code> kapısıdır, buradaki üyeleri herkes kullanabilir. Bir de ikisinin arasında duran <Code>protected</Code> var. O, sınıfın kendisine ve ondan türeyen sınıflara izin verir, Inheritance kısmında ona geri döneceğiz.</p>

                        <AccessTable head={["", "Sınıfın kendisi", "Türeyen sınıflar", "Dışarıdaki kod"]} yes="Ulaşabilir" no="Ulaşamaz" />

                        <SubHeading>Kuralları kapıya koymak</SubHeading>

                        <p>Genelde veriyi <Code>private</Code> yapar, dışarıya yalnızca gerekli methodları açarız. Artık veriye giden her yol bizim yazdığımız koddan geçer, kuralları da bu yolların üzerine koyarız.</p>

                        <p>İlk durak constructor olur, çünkü her nesne hayatına orada başlar. Gelen değer kurallara uymuyorsa hata fırlatırız ve o nesne hiç oluşmaz. Böylece geçersiz bir veriyle yola çıkmamış oluruz.</p>

                        <p>Sonrasında iş, veriyi değiştiren methodlara düşer. Bu methodlar yeni değeri önce kontrol eder, uygunsa veriyi değiştirir, değilse eskisine dokunmadan isteği reddeder. Aynı kontrol birden fazla yerde gerekiyorsa onu <Code>private</Code> bir methoda taşırız. Kural bir gün değişirse tek bir yeri düzeltmemiz yeter.</p>

                        <SubHeading>Duvarda delik açan setter’lar</SubHeading>

                        <p>Dışarıdaki kod <Code>private</Code> bir veriye doğrudan ulaşamadığı için bazen ona bir method üzerinden yol açarız. Verinin değerini okuyup döndüren methoda getter, değerini değiştiren methoda ise setter denir.</p>

                        <p>İkisi de işe yarar ama burada sık yapılan bir hata var, o da her veriye düşünmeden getter ve setter yazmak. Hiçbir şeyi kontrol etmeyen bir setter, duvarda açılmış bir delikten farksızdır, çünkü herkes veriyi yine istediği gibi değiştirebilir. Bu yüzden önce dışarının gerçekten ne yapmak istediğini düşünmeli ve ona uygun bir method yazmalıyız.</p>

                        <SubHeading>İlk kapsülümüz bir mesaj</SubHeading>

                        <p>Şimdi bütün bunları bir araya getirip mesajlaşma uygulamamızı yazmaya başlayalım. Bir mesajlaşma uygulamasının en temel parçası mesajın kendisidir, bu yüzden ilk sınıfımız <Code>Message</Code> olacak.</p>

                        <CodeBlock code={message.data} />

                        <p>İki veri de duvarın arkasında duruyor. <Code>text</Code> mesajın metnini, <Code>sentAt</Code> ise gönderildiği anı tutuyor. Yanlarındaki <Code>isValid</Code> kuralımızı taşıyor, bir mesaj boş olamaz ve 500 karakteri geçemez. Bu kurala birden fazla yerde ihtiyaç duyacağımız için onu <Code>private</Code> bir methoda koyduk.</p>

                        <p>Sırada ilk durağımız olan constructor var.</p>

                        <CodeBlock code={message.create} firstLine={message.createLine} />

                        <p>Metin kurala uymuyorsa hata fırlatıyoruz ve mesaj hiç oluşmuyor. Uyuyorsa metni kaydediyor, <Code>now()</Code> ile de o anın saatini alıp saklıyoruz.</p>

                        <p>Peki kullanıcı, yazım hatası gibi bir sebeple gönderdiği mesajı düzenlemek isterse? Burada <Code>setText</Code> adında bir setter yazabilirdik. Ama kullanıcının asıl istediği metni değiştirmek değil, mesajı düzenlemek. Düzenlemenin de kendine ait bir kuralı var, üzerinden 15 dakika geçen bir mesaj artık değiştirilemez.</p>

                        <CodeBlock code={message.edit} firstLine={message.editLine} />

                        <p><Code>edit</Code> önce geçen süreye, sonra yeni metne bakıyor. İkisi de uygunsa mesaj değişiyor, değilse eski metne hiç dokunulmuyor. Metni ekranda gösterebilmek için bir de getter yazdık. Dışarıdaki kod artık mesajı ancak bu kapılardan geçerek kullanabilir.</p>

                        <CodeBlock code={message.use} />

                        <p>Böylece ilk sınıfımız tamamlandı. Kendi bilgisayarınızda denemek isterseniz kodun tamamı aşağıda.</p>

                        <Foldable label="Kodun tamamını göster">
                            <CodeBlock code={message.whole} />
                        </Foldable>

                        <p>Artık mesajımızın metni yalnızca bizim koyduğumuz kurallara göre değişebiliyor. Bir gün metinde bir yanlışlık görürsek de bütün programı aramamız gerekmiyor, bakacağımız ilk yer bu sınıf oluyor.</p>

                        <p>Ama bir sınıfın içini korumak, onu kullanmayı kendiliğinden kolaylaştırmaz. Dışarıdaki kod bir işi yaptırmak için içeride neler olup bittiğini bilmek zorunda kalıyorsa, kapsül ne kadar sağlam olursa olsun kullanması zordur. İçeriyi koruduk, peki dışarıdan bakan ne görmeli? İşte <NextSection>Abstraction</NextSection> da tam olarak bu yüzden var. Öyleyse kapsülün içinden çıkalım ve ona bir de dışarıdan bakalım.</p>

                        <Heading id="abstraction">Abstraction</Heading>

                        <p>Dışarıdan tek bir iş gibi görünen şeylerin arkasında çoğu zaman birçok adım vardır. Bu adımlar ortada durduğunda, işi yaptırmak isteyen herkes onları bilmek zorunda kalır. Kodu okuyan kişi de ne yapılmak istendiğini, nasıl yapıldığının arasından bulup çıkarmaya çalışır.</p>

                        <p>Program küçükken bu pek sorun olmaz. Ama program büyüdükçe adımların sayısı artar, aklımızda tutabileceklerimiz ise aynı kalır. Bir süre sonra küçük bir değişiklik yapmak için bile sistemin yarısını hatırlamamız gerekir. Üstelik büyük programları çoğu zaman tek başımıza yazmayız. Bizim yazdığımız bir parçayı kullanmak isteyen başka bir programcı da önce bizim bildiğimiz bütün ayrıntıları öğrenmek zorunda kalır.</p>

                        <SubHeading>Ayrıntıları soyup özü bırakmak</SubHeading>

                        <p>Abstraction, yani soyutlama, bu yükü adının söylediği şeyi yaparak hafifletir. Bir işin nasıl yapıldığını soyar, geriye ne yapıldığını bırakır. Böylece birçok parça, içini düşünmeden kullanabileceğimiz tek bir kavrama dönüşür.</p>

                        <KeySentence>“Ne yaptığını söylerim, nasıl yaptığı bende kalır.”</KeySentence>

                        <p>Ama her parça yan yana geldiğinde bir kavram oluşturmaz, bunun için aynı amaca hizmet etmeleri gerekir. Böyle parçalar kendi içinde tutarlı bir bütün, yani bir modül oluşturur. Abstraction da bu modülün dışarıya ne sunacağını belirler. Sunulan bu kısma arayüz (interface) denir.</p>

                        <p>Soyulan ayrıntılar yok olmaz, modülün içinde çalışmaya devam eder. Dışarıdaki kod ise yalnızca arayüzü bilir ve onu kullanır. İçerideki yöntem bir gün değişse bile arayüz aynı kaldığı sürece dışarıdaki kod bundan etkilenmez. Aynı şey programcılar için de geçerlidir. Kodumuzu ilk kez gören biri, nasıl çalıştığını çözmeden arayüzüne bakıp onu kullanmaya başlayabilir.</p>

                        <p>Bu, ilk bakışta Encapsulation’a benzeyebilir, çünkü ikisinde de içeride kalan bir şeyler vardır. Ama baktıkları yer farklıdır. Encapsulation içeriye bakar, veriyi korumak için “buna dokunamazsın” der. Abstraction ise dışarıya bakar, işimizi kolaylaştırmak için “sana gereken bu, gerisini bana bırak” der.</p>

                        <SubHeading>Gerçeği soyutlayıp sınıfa dönüştürmek</SubHeading>

                        <p>Nesne yönelimli programlamada soyutlama, daha ilk methodu yazmadan, neyin bir sınıf olacağına karar verirken başlar. Çözmek istediğimiz problemde adını koyabildiğimiz, kendine ait bilgileri ve davranışları olan kavramları ararız. Bunları sınıfa dönüştürdüğümüzde kodumuz artık sayılarla ve metinlerle değil, problemin kendi kavramlarıyla konuşur.</p>

                        <p>Ama bir sınıf, temsil ettiği şeyin birebir kopyası değildir. Gerçek hayattaki her şeyin sayısız özelliği vardır, biz yalnızca programımızın amacı için önemli olanları alırız. Bu yüzden aynı şey, iki farklı programda bambaşka iki sınıfa dönüşebilir. Oluşturduğumuz her sınıf da daha büyük kavramların yapı taşı olur ve programı böyle kat kat kurarız.</p>

                        <SubHeading>Dışarıdan içeriye doğru inşa etmek</SubHeading>

                        <p>Peki iyi bir arayüzü kodda nasıl kurarız? C++ dilinde bunun için tek bir anahtar kelime yoktur, asıl işi bizim verdiğimiz kararlar yapar. İlk karar da nereden başlayacağımızdır. İçeriden başlarsak arayüzümüz oradaki adımlara benzer ve ayrıntılar dışarıya sızar. Bu yüzden önce sınıfı kullanacak kişinin yerine geçer, ne yaptırmak istediğine bakarız.</p>

                        <p>Bu istek bir <Code>public</Code> method olur. Adı işin nasıl yapıldığını değil, ne yapıldığını anlatmalıdır, çünkü içerideki yöntem değiştiğinde ismin hâlâ doğru kalması gerekir. Method dışarıdan yalnızca gerçekten ihtiyaç duyduğu bilgileri ister, iş bittiğinde de sonucu açıkça bildirir. Böylece onu kullanan kişi, içine bakmadan neyle karşılaşacağını bilir.</p>

                        <p>İçeriyi yazmaya ancak bundan sonra geçeriz. İşin adımlarını kendi isimleri olan küçük <Code>private</Code> methodlara ayırır, <Code>public</Code> methodun içinde sırayla çağırırız. Bu adımların her biri de küçük bir soyutlamadır. Bu sayede kod içeriden bakan için de kolay okunur.</p>

                        <p>Burada <Code>private</Code> kelimesini yeniden görmek kafa karıştırabilir, çünkü onu Encapsulation’da da kullanmıştık. İki prensip burada birlikte çalışır. Dışarıya neyin sunulacağına Abstraction karar verir, geri kalanına dışarıdan ulaşılamamasını ise Encapsulation sağlar.</p>

                        <SubHeading>Özü de soyup atmak</SubHeading>

                        <p>Soyutlama yaparken en sık düşülen hata, soymayı fazla ileri götürmektir. Ayrıntılardan kurtulmaya çalışırken, kullanan kişinin gerçekten bilmesi gereken bir şeyi de saklarız. Bir iş başarısız olduğunda bunu bildirmeyen method buna iyi bir örnektir. Dışarıdan bakınca her şey yolunda görünür, oysa istenen iş hiç yapılmamıştır. Bu yüzden bir şeyi saklamadan önce, onu bilmeyen birinin yanlış bir karar verip vermeyeceğini düşünmeliyiz.</p>

                        <p>Bir diğer hata da ortada bir ihtiyaç yokken soyutlamaktır. İleride lazım olur diye eklenen her katman, kodu okuyan kişinin öğrenmesi gereken yeni bir kavramdır. Karşılığında bir şeyi basitleştirmiyorsa yükü hafifletmez, aksine artırır. Nelerin gerçekten ortak olduğunu görmeden kurduğumuz bir soyutlamayı sonradan sökmek de, onu hiç kurmamış olmaktan çok daha zordur.</p>

                        <p>Şunu da unutmamak gerekir ki en iyi soyutlama bile altındaki gerçeği tamamen yok edemez. İçerideki iş yavaşsa, arayüz ne kadar sade olursa olsun dışarıdaki de bekler. İyi bir soyutlama bunu yok saymaz, kullanan kişiye bilmesi gerektiği kadarını söyler.</p>

                        <SubHeading>Mesajı gönderen bir sohbet</SubHeading>

                        <p>Aslında ilk soyutlamamızı farkında olmadan yaptık. Gerçek bir mesajın sayısız özelliği vardır ama biz <Code>Message</Code> sınıfına yalnızca metnini ve gönderildiği anı aldık, çünkü uygulamamız için önemli olan bunlardı. Şimdi bu sınıfı yapı taşı olarak kullanıp bir üst kata çıkıyoruz. Mesajlar bir sohbetin içinde gönderilir, bu yüzden yeni sınıfımız <Code>Chat</Code> olacak.</p>

                        <p>Yine dışarıdan başlayalım. Sohbeti kullanan kod ne isteyebilir? Bir metin göndermek ve gidip gitmediğini öğrenmek.</p>

                        <CodeBlock code={chat.use} />

                        <p>Dışarının bilmesi gereken her şey bu kadar. Ne istediğimiz belli olduğuna göre artık içeriye geçip <Code>send</Code> methodunu yazabiliriz.</p>

                        <CodeBlock code={chat.outside} />

                        <p><Code>send</Code> önce metinden bir mesaj oluşturuyor. Metnin kurallara uyup uymadığına burada tekrar bakmıyoruz, o iş <Code>Message</Code> sınıfının. Kurala uymayan bir metin gelirse constructor hata fırlatıyor ve gönderme hiç başlamıyor. Sonra mesaj şifreleniyor ve sunucuya yükleniyor. Bağlantı koparsa en fazla üç kez deniyoruz, yine olmazsa <Code>false</Code> döndürüp bunu dışarıya bildiriyoruz.</p>

                        <p>Geriye <Code>send</Code> methodunun kullandığı adımlar kaldı.</p>

                        <CodeBlock code={chat.inside} firstLine={chat.insideLine} />

                        <p>Gerçek bir sunucumuz olmadığı için bu iki adım şimdilik birer taklit. <Code>encrypt</Code> yalnızca harfleri kaydırıyor ve gerçek bir güvenlik sağlamıyor, <Code>upload</Code> ise veriyi ekrana yazıyor. Ama soyutlamanın gücü de tam burada görünüyor. Bir gün bunları gerçekleriyle değiştirsek bile <Code>{`chat.send("Selam")`}</Code> satırı aynı kalır.</p>

                        <p>Kodun son hali aşağıda, isterseniz kendi bilgisayarınızda deneyebilirsiniz.</p>

                        <Foldable label="Kodun tamamını göster">
                            <CodeBlock code={chat.whole} />
                        </Foldable>

                        <p>Buraya kadar oluşturduğumuz her parçaya tek başına baktık. Encapsulation ile içini koruduk, Abstraction ile dışarıya ne sunacağını belirledik. Artık elimizde kendi kurallarını koruyan ve içine bakmadan kullanabildiğimiz sınıflar var.</p>

                        <p>Ama bir program, birbirinden kopuk parçalardan oluşmaz. Parçalar çoğaldıkça bazılarının birbirine benzediğini, aynı bilgileri ve davranışları paylaştığını görürüz. Her birini ayrı ayrı yazarsak ortak olan kısmı da her seferinde tekrar etmiş oluruz. Peki bu ortaklığı bir kez yazıp aralarında paylaştırabilir miyiz? İşte <NextSection>Inheritance</NextSection> bunun için var. Ortak olanı tek bir yerde toplar, böylece onu yönetmek de değiştirmek de kolaylaşır. Öyleyse sınıfların kendisinden çıkıp aralarındaki ilişkiye bakalım.</p>

                        <Heading id="inheritance">Inheritance</Heading>

                        <p>Aynı kodu birkaç yere yazmak ilk başta zararsız görünür. Kopyalar o an birebir aynıdır ve hepsi çalışır. Ama kod yazıldığı gibi kalmaz, zamanla değişir. Ortak bir kuralı değiştirmek istediğimizde bütün kopyaları tek tek bulup düzeltmemiz gerekir. Birini unutursak program çoğu zaman hata vermez, çalışmaya devam eder. Ama aynı kalması gereken parçalar artık farklı davranıyordur ve bunu genellikle iş işten geçtikten sonra fark ederiz.</p>

                        <p>Tekrarı, ortak kısmı ayrı bir yere alıp oradan kullanarak da azaltabiliriz. Ama bu, parçalar arasındaki bağı kurmaz. Bizim aklımızda hepsi aynı ailedendir, kodun hiçbir yerinde ise bu yazmaz. Program için birbirlerine yabancıdırlar.</p>

                        <p>Birbirine yabancı parçalara ortak bir adla seslenemeyiz. Hepsine uygulanacak tek bir işi bile her biri için ayrı ayrı yazarız. Aileye yeni bir üye katıldığında da onları kullanan her yere dönüp bu yeni üyeyi tanıtmamız gerekir. Yani aile büyüdükçe yalnızca kendisi değil, ona dokunan bütün kod da büyür.</p>

                        <SubHeading>Aile bağını koda yazmak</SubHeading>

                        <p>Inheritance, yani miras, aklımızdaki bu aile bağını kodun içine taşır. Ailenin ortak yanlarını tek bir sınıfa yazarız, buna temel sınıf (base class) denir. Ailenin üyeleri bu sınıftan türer ve ortak olan her şeye baştan sahip olur. Türeyen sınıfa (derived class) yalnızca kendine özgü olanı yazmak kalır.</p>

                        <KeySentence>“Ortak olanı yukarıda belirlerim, o türden olan herkes onu taşır.”</KeySentence>

                        <p>Yukarıdaki bu yer temel sınıftır. Bir sınıfın ondan türemesi için benzemesi yetmez, gerçekten o türden olması gerekir. Yani türetmek yeni bir akrabalık kurmaz, zaten var olanı programa söyler. Program bunu bildiğinde hepsine ortak bir adla seslenebilir, ortak yanlarını kullanan bir işi tek bir kez yazabiliriz. Aileye yeni bir üye katıldığında da bu iş onu değişmeden kabul eder.</p>

                        <p>Miras kelimesi yine de bir noktada yanıltabilir. Gerçek hayatta miras bir kez devredilir ve orada biter. Buradaki bağ ise kopmaz, yukarıda yaptığımız bir değişiklik aşağıdaki bütün sınıflara yansır. Ortak kısmın kopyaları olmadığı için birbirinden ayrışacak bir şey de kalmaz. Ama aynı bağ, temel sınıfta yapılan bir hatayı da bütün aileye taşır.</p>

                        <p>Bunu bir araç ailesinde görelim. Her aracın bir gövdesi ve tekerlekleri vardır, bunları yukarıda bir kez yazarız. Otomobil, kamyon ve itfaiye aracı bunları hazır alır, üzerine yalnızca kendi parçasını ekler. Bir gün yukarıya far eklersek üçünün de farı olur.</p>

                        <VehicleScene locale={locale} />

                        <p>Peki yukarıya ne yazacağımızı nasıl buluruz? Burada Abstraction yeniden karşımıza çıkar. Aynı türden parçaların farklarını soyduğumuzda geriye hepsini o türden yapan öz kalır, temel sınıf da bu özdür. Yani özü bulmak Abstraction’ın, parçaları o öze bağlamak ise Inheritance’ın işidir.</p>

                        <SubHeading>Türetmeden önce sormak</SubHeading>

                        <p>Bir sınıfı türetmeden önce tek bir soru sorarız. Bu, onun bir türü mü, yoksa ona sahip mi? Otomobil bir araçtır, o yüzden araçtan türer. Motor ise otomobilin bir türü değil, bir parçasıdır. Onu türetmeyle değil, otomobilin içinde bir üye olarak tutarız.</p>

                        <SubHeading>Bağı kurmak</SubHeading>

                        <p>C++ dilinde türetmek için yeni sınıfın adından sonra iki nokta koyar, ardından temel sınıfın adını yazarız. Otomobili araçtan türetmek istersek sınıfın ilk satırı <Code>class Car : public Vehicle</Code> olur. Bu satırı “otomobil bir araçtır” diye okuyabiliriz.</p>

                        <p>Bu satırdan sonra araçta yazılı olan her şey otomobilin de bir parçasıdır, onları yeniden yazmayız. Otomobilin içine yalnızca ona özgü olanı ekleriz. Aradaki <Code>public</Code> kelimesi de aracın dışarıya açık methodlarının otomobilde de açık kalmasını sağlar. Onu yazmazsak bu methodlar otomobilde dışarıya kapanır.</p>

                        <p>Ama devralmak, her şeye ulaşabilmek demek değildir. Aracın <Code>private</Code> üyeleri otomobilin içinde de bulunur, yine de otomobilin kodu onlara doğrudan dokunamaz. Türeyen sınıfların da kullanmasını istediğimiz üyeleri <Code>protected</Code> yaparız. Encapsulation kısmında geri döneceğimizi söylediğimiz kelime buydu. Bu üyeler aileye açık, dışarıya kapalıdır.</p>

                        <p>Bir otomobil oluşturduğumuzda önce araç kısmının constructor’ı çalışır, sonra otomobilinki. Sahnede de önce gövde inmiş, kendine özgü parça onun üstüne oturmuştu.</p>

                        <SubHeading>Benzeyeni akraba sanmak</SubHeading>

                        <p>Inheritance’ta en sık yapılan hata, onu yalnızca aynı kodu tekrar yazmamak için kullanmaktır. Otomobilin de evin de kapısı vardır, ama bu onları akraba yapmaz. Yalnızca kapının kodunu paylaşmak için birini diğerinden türetirsek program artık evi de bir araç sanır ve araç beklenen her yerde onu kabul eder. Ortak olan yalnızca bir parçaysa onu ayrı bir sınıf yapar, ihtiyacı olanın içine üye olarak koyarız.</p>

                        <p>İkinci hata, temel sınıfa herkeste olmayan bir şeyi yazmaktır. İtfaiye aracına gereken merdiveni yukarıya eklersek otomobilin de merdiveni olur. Yukarıya yazdığımız her şey, bütün aile adına verilmiş bir sözdür. Üyelerden biri bile bu sözü tutamıyorsa onun yeri yukarısı değil, gerçekten ona sahip olan sınıftır.</p>

                        <p>Üçüncüsü de aileyi gereğinden fazla derinleştirmektir. Her sınıf bir başkasından türedikçe en alttakini anlamak için üstündeki bütün sınıfları okumamız gerekir. En yukarıdaki küçük bir değişikliğin nerelere uzandığını görmek de zorlaşır. Bu yüzden aileyi olabildiğince kısa tutar, yeni bir kat eklemeden önce ona gerçekten ihtiyacımız olup olmadığına bakarız.</p>

                        <SubHeading>Mesajların ailesi</SubHeading>

                        <p>Şimdi uygulamamıza iki yeni özellik ekleyelim. Kullanıcılar artık fotoğraf ve ses de gönderebilsin. Önce sorumuzu soralım. Fotoğraf mesajı bir mesaj mıdır? Evet, ses mesajı da öyle. O halde üçünü aynı aileden türetebiliriz.</p>

                        <p>Peki yukarıya ne yazacağız? Bunun için üç mesajın farklarını bir kenara bırakıp geriye ne kaldığına bakalım. Biri yazıdan, biri görüntüden, biri sesten oluşuyor. Ama hangisi olursa olsun her mesaj bir anda gönderilir ve karşı taraf onu ya görmüştür ya da görmemiştir. İşte mesajı mesaj yapan bu iki bilgi hepsinde ortaktır, bu yüzden onları <Code>Message</Code> sınıfına yazıyoruz.</p>

                        <p>Metin ise ortak değildir. Bugüne kadar tek tür mesajımız olduğu için onu da <Code>Message</Code> içinde tutmuştuk. Orada bıraksaydık fotoğrafın da sesin de boş bir metni ve işe yaramayan bir düzenleme methodu olurdu. Bu yüzden onu oradan çıkarıyoruz.</p>

                        <CodeBlock code={family.base} />

                        <p>Metin mesajının 15 dakika kuralı için mesajın ne zaman gönderildiğini bilmesi gerekiyor. Yine de <Code>sentAt</Code> alanını aileye açmadık, çünkü o zaman her yeni üye gönderilme anını değiştirebilirdi. Onun yerine <Code>protected</Code> bir method yazdık. Aile mesajın yaşını sorabilir, ama onunla oynayamaz.</p>

                        <p>Metne ait her şey de artık kendi sınıfında.</p>

                        <CodeBlock code={family.text} />

                        <p>Kurallar aynı kaldı, yalnızca yerleri değişti. Constructor’ın içinde <Code>sentAt</Code> artık geçmiyor, çünkü o kısmı <Code>Message</Code> kendi constructor’ında hallediyor.</p>

                        <p>Fotoğraf ise yan yana dizilmiş renkli noktalardan oluşur. Bu noktaları sırayla tutar, bir satıra kaç tanesinin sığdığını da genişlikle belirtiriz. Kuralı da kendine özgüdür. Noktalar satırları tam doldurmuyorsa ortada bir fotoğraf yoktur.</p>

                        <CodeBlock code={family.photo} />

                        <p>Ses bir dalgadır. Mikrofon bu dalgayı saniyede binlerce kez ölçer, biz de ölçümleri sırayla tutarız. Kaç ölçüm olduğunu bildiğimiz için kaydın kaç saniye sürdüğünü ayrıca yazmamıza gerek kalmaz.</p>

                        <CodeBlock code={family.voice} />

                        <p>Gerçek uygulamalar yer kazanmak için fotoğrafı ve sesi sıkıştırarak saklar, biz burada sıkıştırılmamış hallerini tutuyoruz.</p>

                        <p>Üç sınıf da bambaşka veriler tutuyor ve kendi kuralını kendisi koruyor. Fotoğrafın ve sesin içinde gönderilme anı ya da görülme bilgisiyle ilgili tek bir satır yok, yine de ikisi de bunları biliyor.</p>

                        <CodeBlock code={family.use} />

                        <p><Code>Chat</Code> sınıfında ise tek bir değişiklik yapıyoruz. Metin gönderdiği için artık <Code>Message</Code> yerine <Code>TextMessage</Code> kullanıyor. Kodun son hali aşağıda.</p>

                        <Foldable label="Kodun tamamını göster">
                            <CodeBlock code={family.whole} />
                        </Foldable>

                        <p>Inheritance ile parçalar arasındaki bağı kurduk. Ortak olanı yukarıda bir kez yazdık, türeyen her sınıf da onu alıp üzerine kendi farkını ekledi. Artık program hepsinin aynı aileden olduğunu biliyor ve onlara ortak bir adla seslenebiliyoruz.</p>

                        <p>Ama aynı aileden olmak, aynı şekilde davranmak demek değildir. Hepsinden aynı şeyi istesek bile her biri bunu kendine göre yapmalıdır. Bir mesajı göstermek istediğimizde metin yazılır, fotoğraf çizilir, ses çalınır. Her seferinde karşımızdakinin türünü sorup ona göre davranırsak ortak adın bir anlamı kalmaz, aileye katılan her yeni üye için de aynı yerlere dönmemiz gerekir. Peki isteği bir kez söyleyip nasıl yapılacağını onlara bırakabilir miyiz? İşte <NextSection>Polymorphism</NextSection> bunun için var. Öyleyse aynı isteğin nasıl farklı cevaplar bulduğuna bakalım.</p>

                        <Heading id="polymorphism">Polymorphism</Heading>

                        <p>Aynı ailenin üyelerinden çoğu zaman aynı işi bekleriz. İşin adı da amacı da hepsinde ortaktır, ama yapılışı türe göre değişir. Her tür o işi kendine göre özelleştirir. Yani ortada birbirinden kopuk işler değil, tek bir işin farklı yapılışları vardır.</p>

                        <p>Bu farkı koda yansıtmanın akla ilk gelen yolu, önce türü sormaktır. Şu türdense böyle yap, bu türdense şöyle yap. Tek bir yerde duran böyle bir soru kimseyi rahatsız etmez. Ama program büyüdükçe aynı soru başka işler için de sorulmaya başlar ve kodun dört bir yanına dağılır.</p>

                        <p>O zaman her türün kendine özgü yolu kendi sınıfında değil, onu kullanan yerlerde birikir. Tek bir türün nasıl davrandığını anlamak için bütün bu yerleri dolaşmamız gerekir. Yeni bir tür eklediğimizde de her birini bulup yeni bir cevap yazarız. Birini atlarsak program çoğu zaman bizi uyarmaz, yeni tür orada yok sayılır ya da ona başka bir türmüş gibi davranılır.</p>

                        <p>Oysa bir işin kendi türünde nasıl yapılacağını en iyi bilen, nesnenin kendisidir. Biz ise işi ona bırakmak yerine onun adına karar vermeye çalışırız.</p>

                        <SubHeading>Kararı nesneye bırakmak</SubHeading>

                        <p>Polymorphism, bir işin nasıl yapılacağına onu yapan nesnenin karar vermesidir. Adı Yunanca “çok” ve “biçim” kelimelerinden gelir. İstek tektir, ama her tür ona kendi biçimiyle karşılık verir.</p>

                        <KeySentence>“Ne istediğimi söylerim, nasıl yapacağını o bilir.”</KeySentence>

                        <p>Bunun için önce işin adını temel sınıfa yazarız. Böylece ailedeki herkesten aynı şeyi isteyebiliriz. Sonra her tür, o işi kendi sınıfının içinde kendine göre yapar. İsteği yapan kod karşısındakinin hangi tür olduğunu bilmez, bilmesine gerek de yoktur. Doğru yapılış, program çalışırken nesnenin gerçek türüne göre seçilir.</p>

                        <p>Böylece türü sormamıza gerek kalmaz. Her türün kendine özgü yolu, dağıldığı yerlerden kendi sınıfına döner. Aileye yeni bir tür katıldığında da eski kodu değiştirmeyiz, yalnızca yeni sınıfı yazarız. Onu daha önce hiç görmemiş olan kod bile onunla çalışabilir.</p>

                        <p>Polymorphism burada diğer prensiplerin üzerinde durur. Hepsine aynı isteği yapabilmemizi sağlayan ortak ad Inheritance’tan gelir. İstenen iş ile yapılışını birbirinden ayırmak ise Abstraction’ın fikridir. Polymorphism bu ikisini birleştirir ve tek bir isteğe birçok yapılış kazandırır.</p>

                        <SubHeading>Her türde aynı mı?</SubHeading>

                        <p>Temel sınıfa bir method yazarken kendimize tek bir soru sorarız. Bu iş her türde aynı şekilde mi yapılır? Cevap evetse alıştığımız gibi yazar ve bırakırız. Bir aracın farını yakmak otomobilde de kamyonda da aynıdır, onu özelleştirmeye gerek yoktur.</p>

                        <p>Bazı türler o işi farklı yapabiliyorsa methodun başına <Code>virtual</Code> ekleriz. Bu kelime, türeyen sınıflara “istersen bunu kendine göre yap” der. Araçların kornası buna güzel bir örnektir. Yukarıya sıradan bir korna sesi yazarız, otomobil ve kamyon onu olduğu gibi kullanır. İtfaiye aracı ise aynı methodu kendi sınıfında yeniden yazar ve siren çalar. Buna override etmek denir.</p>

                        <p>Yeniden yazdığımız methodun sonuna <Code>override</Code> ekleriz. Zorunlu değildir, ama bizi sessiz bir hatadan korur. Methodun adını yanlış yazarsak ya da yukarıdaki <Code>virtual</Code> değilse aslında hiçbir şeyi değiştirmemiş oluruz. <Code>override</Code> yazdığımızda derleyici bunu fark eder ve bizi uyarır.</p>

                        <SubHeading>Cevabı türlere bırakmak</SubHeading>

                        <p>Bazen de yukarıya yazacak ortak bir yol bulamayız. Her arabanın kapısı açılır, ama nasıl açılacağı türüne bağlıdır. Otomobilin kapısı dışa açılır, spor arabanınki yukarı kalkar, minibüsünki yana kayar. Türünü bilmediğimiz bir arabanın kapısının nasıl açılacağını söyleyemeyiz. Böyle bir methodun gövdesini yazmaz, sonuna “<Code>= 0</Code>” koyarız. Bu, “her araba bunu yapabilmeli, ama nasıl yapacağını ben bilmiyorum” demektir.</p>

                        <DoorScene locale={locale} />

                        <p>İçinde böyle bir method olan sınıfa abstract class denir. Eksik bir yanı olduğu için ondan tek başına nesne oluşturamayız. Türeyen sınıf da bu methodu yazmadıkça eksik kalır, bu yüzden unutmamız mümkün olmaz.</p>

                        <p>Abstract class, Abstraction kısmında gördüğümüz arayüz fikrinin C++’taki en açık halidir. Yukarıda yalnızca ne isteneceği yazar, nasıl yapılacağı bütünüyle aşağıda kalır.</p>

                        <SubHeading>Kararın verildiği an</SubHeading>

                        <p>Kapıyı açan kodu yazarken karşımıza hangi arabanın geleceğini çoğu zaman bilemeyiz. Bu ancak program çalışırken belli olur. <Code>virtual</Code> da kararı tam bu ana bırakır. C++ o anda karşısındaki nesnenin gerçek türüne bakar ve kapıyı ona göre açar. Buna runtime, yani çalışma zamanı kararı denir.</p>

                        <p>Methodun başında <Code>virtual</Code> yoksa karar çok daha önce, kod derlenirken verilir. Buna da compile time, yani derleme zamanı denir. O anda ortada henüz bir nesne yoktur, derleyici yalnızca kodda yazan türe bakabilir. Orada “araç” yazıyorsa gelen bir minibüs bile olsa aracın methodu çalışır.</p>

                        <p>Bunun için nesneye doğru şekilde ulaşmamız da gerekir. Bir minibüsü araç türünden bir değişkene kopyalarsak C++ yalnızca araç kısmını alır, minibüse özgü her şey geride kalır. Bu yüzden nesneyi kopyalamaz, ona bir referans (<Code>&amp;</Code>) ya da pointer (<Code>*</Code>) ile ulaşırız. İkisi de nesnenin bulunduğu yeri gösterir, böylece ona yalnızca “araç” desek de karşımızdaki hâlâ bir minibüstür.</p>

                        <SubHeading>Yine de türünü sormak</SubHeading>

                        <p>Polymorphism’de en sık yapılan hata, onu kurduktan sonra bile türü sormaya devam etmektir. Kapıyı açmasını istemeden önce karşımızdakinin minibüs olup olmadığına bakıyorsak kararı yine nesnenin elinden almış oluruz. Yeni bir tür eklendiğinde de aynı yerlere dönmemiz gerekir. Böyle bir soru sorma ihtiyacı duyduğumuzda çoğu zaman temel sınıfta bir method eksiktir. Çözüm soruyu çoğaltmak değil, o işi de ortak bir isteğe dönüştürmektir.</p>

                        <p>İkinci hata, isteğin anlamını değiştirmektir. Her tür kapısını kendine göre açabilir, ama sonunda kapının açılmış olması gerekir. Bir sınıf aynı methodun içinde kapıyı kilitlerse derleyici buna itiraz etmez, ona güvenen kod ise yanılır. Özelleşebilen şey işin nasıl yapıldığıdır, ne yapıldığı değil.</p>

                        <p>Üçüncüsü de ortada farklı davranacak kimse yokken bu yapıyı kurmaktır. Tek bir tür varsa ya da hepsi işi aynı şekilde yapıyorsa <Code>virtual</Code> bize bir şey kazandırmaz. Yalnızca kodu okuyanı, var olmayan başka türler aramaya iter. Bu yüzden ikinci bir yapılış gerçekten ortaya çıkana kadar sade bir method yeterlidir.</p>

                        <SubHeading>Kendini gösteren mesajlar</SubHeading>

                        <p>Uygulamamızda üç tür mesaj var ama <Code>Chat</Code> hâlâ yalnızca metin gönderebiliyor. Artık hepsini aynı sohbette tutmak istiyoruz. Önce sohbetin bir mesajdan ne isteyeceğine bakalım. Mesaj, sunucuya gönderilecek hale gelebilmeli ve ekranda kendini gösterebilmeli. İkisi de her mesajda olmalı, ama ikisinin de ortak bir yapılışı yok. Bu yüzden onları <Code>Message</Code> sınıfına gövdesiz ekliyoruz.</p>

                        <CodeBlock code={show.requests} />

                        <p>Böylece <Code>Message</Code> bir abstract class oldu. Zaten yalnızca “mesaj” olan bir şey gönderemezdik, şimdi bunu kod da söylüyor. Sıra türlerin kendi cevaplarında. Metin mesajı için ikisi de kolay.</p>

                        <CodeBlock code={show.text} />

                        <p>Fotoğraf gönderilirken noktalarının renklerini art arda dizer, gösterilirken onları satır satır çizer. Terminalde açık noktalar için <Code>.</Code>, koyu noktalar için <Code>#</Code> kullanıyoruz.</p>

                        <CodeBlock code={show.photo} />

                        <p>Ses mesajı da ölçümlerini art arda dizer, ekranda ise süresini gösterir.</p>

                        <CodeBlock code={show.voice} />

                        <p>Şimdi <Code>Chat</Code> sınıfına dönelim. <Code>send</Code> artık bir metin değil, herhangi bir mesajı gösteren bir pointer alıyor.</p>

                        <CodeBlock code={show.outside} />

                        <p>Pointer üzerinden bir method çağırırken nokta yerine <Code>{"->"}</Code> yazarız. Liste de mesajların kendisini değil, pointer’larını tutuyor.</p>

                        <CodeBlock code={show.inside} firstLine={show.insideLine} />

                        <p><Code>Chat</Code> içinde ne metin ne fotoğraf ne de ses geçiyor. O yalnızca istiyor, nasıl yapılacağını mesajlar biliyor. Şimdi üçünü de gönderip sohbeti ekrana yazdıralım. Bir nesnenin pointer’ını, adının başına <Code>&amp;</Code> koyarak alırız.</p>

                        <CodeBlock code={show.use} />

                        <p>Sohbet ekranda şöyle görünür.</p>

                        <CodeBlock code={show.output} language="text" />

                        <p>Tek bir istek, üç farklı cevap. Yarın uygulamaya konum mesajı eklemek istersek <Code>Chat</Code> sınıfında tek bir satır bile değişmez. Yeni sınıfı yazar, iki soruya cevap verir ve göndeririz.</p>

                        <p>Kodun son hali aşağıda, isterseniz kendi mesaj türünüzü ekleyip deneyebilirsiniz.</p>

                        <Foldable label="Kodun tamamını göster">
                            <CodeBlock code={show.whole} />
                        </Foldable>

                        <Heading id="together">Dördü bir arada</Heading>

                        <p>Dört prensibi tek tek inceledik ama uygulamamızda hiçbiri tek başına çalışmadı. Encapsulation her mesajın kendi kurallarını korumasını sağladı. Abstraction, göndermenin bütün ayrıntılarını tek bir <Code>send</Code> isteğinin arkasına aldı. Inheritance mesajların ortak yanlarını bir araya getirdi, Polymorphism de her birinin aynı isteğe kendi cevabını vermesine izin verdi. Konum mesajını <Code>Chat</Code> sınıfına dokunmadan ekleyebilecek olmamız, bunların hepsinin sonucudur.</p>

                        <SubHeading>Değişikliği yerinde tutmak</SubHeading>

                        <p>Bir yazılım yazıldığı gün bitmez. Hataları düzeltilir, yeni özellikler eklenir, bazı kısımları baştan yazılır. Kodun sürdürülebilir olması, bu değişiklikleri her seferinde aynı rahatlıkla yapabilmemiz demektir. Dört prensip de bunu aynı yoldan sağlar ve bir değişikliğin etkisini olabildiğince küçük bir alanda tutar. Düzenleme süresi değişirse <Code>TextMessage</Code> sınıfına, şifreleme değişirse <Code>Chat</Code> sınıfına bakarız. Geri kalan kodun bundan haberi bile olmaz.</p>

                        <p>Modülerlik de buradan doğar. Birbirinin içini bilmeyen parçalar ayrı ayrı yazılabilir, denenebilir ve gerektiğinde yenisiyle değiştirilebilir. Bir ekipte herkesin aynı anda farklı bir parça üzerinde çalışabilmesi de bu sayede kolaylaşır.</p>

                        <SubHeading>Bunu bilerek yapmak</SubHeading>

                        <p>C++ bize <Code>class</Code>, <Code>private</Code> ve <Code>virtual</Code> gibi araçlar verir ama onları bizim yerimize doğru yerde kullanmaz. Bütün verisi ortada duran bir sınıf da derlenir, çalışır ve ilk günlerde hiçbir sorun çıkarmayabilir. Bedelini, proje büyüdüğünde ve o koda aylar sonra geri döndüğümüzde öderiz. Bu yüzden prensipleri sonradan eklenecek bir süs gibi değil, kodu yazarken verdiğimiz kararların bir parçası olarak görmeliyiz. Bunun için her sınıfta kendimize birkaç soru sormamız yeterlidir.</p>

                        <List items={[
                            "Bu veriyi kim değiştirebilmeli?",
                            "Bunu kullanan kişinin gerçekten neyi bilmesi gerekiyor?",
                            "Bu iki şey gerçekten aynı türden mi, yoksa yalnızca benziyorlar mı?",
                            "Yeni bir tür eklendiğinde kaç yere dokunmam gerekecek?",
                        ]} />

                        <p>Yine de amaç dördünü birden her yere yerleştirmek değildir. Küçük bir program için sade bir fonksiyon çoğu zaman daha doğru bir seçimdir. Prensipler bize ne yazacağımızı söylemez, yazdığımız şeyin yarın da anlaşılır ve değiştirilebilir kalıp kalmayacağını sordurur. En başta söylediğimiz ortak amaç da tam olarak buydu.</p>

                        <SubHeading>Son olarak</SubHeading>

                        <p>Bu yazımda OOP’nin 4 temel prensibini, neden ortaya çıktıklarını ve birbirlerini nasıl tamamladıklarını hem anlamaya hem de anlatmaya çalıştım. Umarım siz de bu prensipleri kendi projelerinizde uygulayabilir, büyüdükçe karmaşıklaşmayan, anlaşılır ve değiştirmesi kolay kodlar yazabilirsiniz. Buraya kadar okuduğunuz için teşekkür ederim.</p>
                    </>
                ) : (
                    <>
                        <p><ExternalLink href="https://en.wikipedia.org/wiki/Procedural_programming">Procedural programming</ExternalLink> served many projects for a long time. But as the projects developers worked on grew in scope, it became harder and harder to protect the integrity of data and to manage the connection between that data and the functions working on it. Since the same data could be touched from many different parts of the code, finding the source of a bug sometimes took longer than fixing it, and a small change in one place could break another where nobody expected it. The foundations of <ExternalLink href="https://en.wikipedia.org/wiki/Object-oriented_programming">Object-Oriented Programming</ExternalLink> (OOP) had already been laid in the 1960s with Simula 67, a programming language actually developed to simulate real-life systems. As projects kept growing, this approach spread further too.</p>

                        <p>Unlike procedural programming, OOP didn’t leave data and the functions working on it scattered around. It let programmers gather and manage both within the same structure. That made software easier to control, but to use OOP more effectively, different people in different parts of the world came up with different ideas of their own. <Underline>Over time these ideas were grouped under certain headings and settled into the programming world as the 4 principles:</Underline></p>

                        <CodeWords words={principles} />

                        <p>Each one solves a different problem, but <RedWords>they all share the same goal: keeping software understandable and changeable even as it grows</RedWords>. In this post, we’ll write a small messaging app together in C++ and use it to look at these 4 principles in more detail.</p>

                        <Heading id="encapsulation">Encapsulation</Heading>

                        <p>The data in a program has rules to follow. One value must stay within a certain range, another must change whenever its partner does. But when data sits out in the open, where anyone can reach it, nothing protects those rules, and that is exactly where serious problems begin. Any part of the code can ignore the rules and change the data however it likes, and the program won’t even object.</p>

                        <p>That silence is the real danger. Most of the time, nothing happens at the moment the data breaks. The program keeps running on wrong data, and the error shows up much later, somewhere else entirely. At that point, finding the source means checking every place that touches the data, one by one. As the project grows, so does the number of those places, and after a while nobody can be sure the data is right.</p>

                        <SubHeading>Putting data in a capsule</SubHeading>

                        <p>Encapsulation carries the solution in its name and, instead of leaving data out in the open, puts it inside a capsule. Along with the data, this capsule holds the functions that can change it, and only they can touch it. Code on the outside can’t reach into the capsule. It can only ask the capsule to do something, and the capsule accepts or refuses according to its own rules.</p>

                        <KeySentence>“I keep the data together with its rules, and nothing that breaks them gets in.”</KeySentence>

                        <CapsuleScene locale={locale} />

                        <SubHeading>Building the wall and the door</SubHeading>

                        <p>So how do we build this capsule in code? In C++, our capsule is a <Code>class</Code>. We define the data we want to protect, and the functions working on it, as members of that class. Functions that belong to a class are called methods, and that is what we’ll call them from here on.</p>

                        <p>Bringing the data and the methods together builds the capsule but doesn’t protect it yet. We also have to say which member can be reached from where, and we do that with access specifiers. <Code>private</Code> is the wall of the capsule, and only the class itself can reach the members behind it. <Code>public</Code> is the door, and anyone can use the members there. Then there is <Code>protected</Code>, which stands between the two. It lets in the class itself and the classes derived from it, and we’ll come back to it in the Inheritance section.</p>

                        <AccessTable head={["", "The class itself", "Derived classes", "Code outside"]} yes="Can reach" no="Cannot reach" />

                        <SubHeading>Putting the rules at the door</SubHeading>

                        <p>We usually make the data <Code>private</Code> and open only the necessary methods to the outside. Now every path to the data goes through code we wrote, and those paths are where we put our rules.</p>

                        <p>The first stop is the constructor, because that is where every object begins its life. If the value it receives breaks the rules, we throw an error and the object is never created. That way we never set out with invalid data.</p>

                        <p>After that, the job falls to the methods that change the data. They check the new value first, change the data if it fits, and otherwise refuse the request without touching the old value. If the same check is needed in more than one place, we move it into a <Code>private</Code> method. Should the rule change one day, there is only one place to fix.</p>

                        <SubHeading>Setters that make holes in the wall</SubHeading>

                        <p>Since code on the outside can’t reach <Code>private</Code> data directly, we sometimes open a path to it through a method. A method that reads the value and returns it is called a getter, and one that changes the value is called a setter.</p>

                        <p>Both are useful, but there is a common mistake here, which is writing a getter and a setter for every piece of data without thinking. A setter that checks nothing is no different from a hole in the wall, because anyone can still change the data however they like. So we should first think about what the outside really wants to do, and write a method that fits it.</p>

                        <SubHeading>Our first capsule is a message</SubHeading>

                        <p>Now let’s bring all of this together and start writing our messaging app. The most basic part of a messaging app is the message itself, so our first class will be <Code>Message</Code>.</p>

                        <CodeBlock code={message.data} />

                        <p>Both pieces of data sit behind the wall. <Code>text</Code> holds the text of the message, and <Code>sentAt</Code> holds the moment it was sent. Next to them, <Code>isValid</Code> carries our rule, which says that a message can’t be empty and can’t be longer than 500 characters. We’ll need this rule in more than one place, so we put it in a <Code>private</Code> method.</p>

                        <p>Next comes our first stop, the constructor.</p>

                        <CodeBlock code={message.create} firstLine={message.createLine} />

                        <p>If the text breaks the rule, we throw an error and the message is never created. If it fits, we save the text and use <Code>now()</Code> to store the time at that moment.</p>

                        <p>But what if the user wants to edit a message they sent, because of a typo for example? We could have written a setter called <Code>setText</Code> here. But what the user really wants is not to change the text, it is to edit the message. Editing also has a rule of its own, and a message can no longer be changed once 15 minutes have passed.</p>

                        <CodeBlock code={message.edit} firstLine={message.editLine} />

                        <p><Code>edit</Code> looks at the time that has passed first, and then at the new text. If both are fine the message changes, and if not the old text is never touched. We also wrote a getter so the text can be shown on the screen. From now on, code on the outside can only use the message by going through these doors.</p>

                        <CodeBlock code={message.use} />

                        <p>And with that, our first class is complete. If you’d like to try it on your own computer, the whole code is below.</p>

                        <Foldable label="Show the whole code">
                            <CodeBlock code={message.whole} />
                        </Foldable>

                        <p>Now the text of our message can only change by the rules we set. And if we ever spot something wrong in it, we don’t have to search the whole program, because this class is the first place to look.</p>

                        <p>But protecting the inside of a class doesn’t make it easy to use on its own. If code on the outside has to know what goes on inside just to get something done, the capsule is hard to use no matter how solid it is. We’ve protected the inside, so what should someone looking from the outside see? That is exactly why <NextSection>Abstraction</NextSection> exists. So let’s step out of the capsule and look at it from the outside.</p>

                        <Heading id="abstraction">Abstraction</Heading>

                        <p>Behind things that look like a single task from the outside, there are often many steps. When those steps sit out in the open, everyone who wants the task done has to know them. And anyone reading the code has to dig what is being done out of how it is done.</p>

                        <p>While the program is small, this is hardly a problem. But as it grows, so does the number of steps, while the amount we can keep in our heads stays the same. After a while, even a small change means remembering half the system. Besides, we rarely write large programs alone. Another programmer who wants to use a part we wrote first has to learn every detail we know.</p>

                        <SubHeading>Peeling off the details, keeping the essence</SubHeading>

                        <p>Abstraction lightens this load by doing what its name says, which comes from the Latin for “to draw away”. It takes away how a task is done and leaves what is done. That way, many parts turn into a single concept we can use without thinking about what is inside.</p>

                        <KeySentence>“I’ll tell you what it does. How it does it stays with me.”</KeySentence>

                        <p>But parts don’t form a concept just by sitting side by side, they have to serve the same purpose. Parts like that make up a whole that is consistent within itself, which we call a module. Abstraction decides what this module offers to the outside, and the part it offers is called its interface.</p>

                        <p>The details we take away don’t disappear, they keep working inside the module. Code on the outside only knows the interface and uses that. Even if the way things work inside changes one day, the code outside isn’t affected as long as the interface stays the same. The same goes for programmers. Someone seeing our code for the first time can look at its interface and start using it without working out how it works.</p>

                        <p>At first glance this may look like Encapsulation, because in both of them something stays inside. But they look in different directions. Encapsulation looks inward and, to protect the data, says “you can’t touch this”. Abstraction looks outward and, to make our job easier, says “this is what you need, leave the rest to me”.</p>

                        <SubHeading>Turning reality into a class</SubHeading>

                        <p>In object-oriented programming, abstraction begins before we write a single method, when we decide what should become a class. In the problem we want to solve, we look for concepts we can name, ones with information and behavior of their own. Once we turn them into classes, our code no longer speaks in numbers and strings, but in the concepts of the problem itself.</p>

                        <p>But a class is not an exact copy of the thing it stands for. Everything in real life has countless properties, and we take only the ones that matter for the purpose of our program. That is why the same thing can turn into two very different classes in two different programs. Each class we create also becomes a building block for bigger concepts, and that is how we build the program, layer by layer.</p>

                        <SubHeading>Building from the outside in</SubHeading>

                        <p>So how do we build a good interface in code? C++ has no single keyword for it, and the real work is done by the decisions we make. The first one is where to start. If we start from the inside, our interface ends up looking like the steps in there, and the details leak out. So we first put ourselves in the place of the person who will use the class and look at what they want done.</p>

                        <p>That request becomes a <Code>public</Code> method. Its name should tell what is done, not how, because it has to stay true even when the way it works inside changes. It asks only for the information it really needs, and it clearly reports the result when the work is over. That way, whoever uses it knows what to expect without looking inside.</p>

                        <p>Only then do we move on to writing the inside. We split the work into small <Code>private</Code> methods with names of their own and call them in order inside the <Code>public</Code> one. Each of these steps is a small abstraction too, which makes the code easy to read for someone looking from the inside as well.</p>

                        <p>Seeing the word <Code>private</Code> again may be confusing, because we used it for Encapsulation too. Here the two principles work together. Abstraction decides what is offered to the outside, and Encapsulation makes sure the rest can’t be reached from there.</p>

                        <SubHeading>Peeling off the essence too</SubHeading>

                        <p>The most common mistake in abstraction is taking the peeling too far. While trying to get rid of details, we also hide something the person using the code really needs to know. A method that doesn’t report it when the work fails is a good example. From the outside everything looks fine, but the work was never done. So before hiding something, we should ask whether someone who doesn’t know it could make a wrong decision.</p>

                        <p>Another mistake is to abstract when there is no need for it. Every layer added because it might be useful someday is one more concept the reader of the code has to learn. If it doesn’t make something simpler in return, it adds to the load instead of lightening it. And taking apart an abstraction we built before seeing what the parts really have in common is much harder than never having built it.</p>

                        <p>We should also remember that even the best abstraction can’t fully erase the reality beneath it. If the work inside is slow, the outside waits too, no matter how simple the interface is. A good abstraction doesn’t ignore this, it tells the person using it as much as they need to know.</p>

                        <SubHeading>A chat that sends the message</SubHeading>

                        <p>We actually made our first abstraction without noticing. A real message has countless properties, but we only put its text and the moment it was sent into the <Code>Message</Code> class, because those were what mattered for our app. Now we use that class as a building block and go up one layer. Messages are sent inside a chat, so our new class will be <Code>Chat</Code>.</p>

                        <p>Let’s start from the outside again. What could the code using the chat want? To send a text, and to know whether it was sent.</p>

                        <CodeBlock code={chat.use} />

                        <p>That is all the outside needs to know. Now that we know what we want, we can step inside and write the <Code>send</Code> method.</p>

                        <CodeBlock code={chat.outside} />

                        <p><Code>send</Code> first creates a message from the text. We don’t check the rules for the text again here, because that is the job of the <Code>Message</Code> class. If the text breaks the rules, the constructor throws an error and sending never starts. Then the message is encrypted and uploaded to the server. If the connection drops we try at most three times, and if it still doesn’t work we return <Code>false</Code> to let the outside know.</p>

                        <p>What is left is the steps the <Code>send</Code> method uses.</p>

                        <CodeBlock code={chat.inside} firstLine={chat.insideLine} />

                        <p>Since we don’t have a real server, these two steps are only stand-ins for now. <Code>encrypt</Code> just shifts the letters and provides no real security, and <Code>upload</Code> prints the data to the screen. But this is exactly where the power of abstraction shows. Even if we replace them with the real ones someday, the line <Code>{`chat.send("Hi")`}</Code> stays the same.</p>

                        <p>The latest version of the code is below, if you’d like to try it on your own computer.</p>

                        <Foldable label="Show the whole code">
                            <CodeBlock code={chat.whole} />
                        </Foldable>

                        <p>So far we’ve looked at each part we created on its own. With Encapsulation we protected its inside, and with Abstraction we decided what it offers to the outside. Now we have classes that guard their own rules and that we can use without looking inside.</p>

                        <p>But a program isn’t made of parts cut off from each other. As the parts multiply, we notice that some of them look alike and share the same information and behavior. If we write each one separately, we repeat what they have in common every time. So can we write it once and share it between them? That is what <NextSection>Inheritance</NextSection> is for. It gathers what is common in a single place, which makes it easier to manage and to change. So let’s step out of the classes themselves and look at the relations between them.</p>

                        <Heading id="inheritance">Inheritance</Heading>

                        <p>Writing the same code in a few places looks harmless at first. At that moment the copies are identical and they all work. But code doesn’t stay the way it was written, it changes over time. When we want to change a shared rule, we have to find and fix every copy one by one. If we forget one, the program usually gives no error and keeps running. But parts that should have stayed the same now behave differently, and we usually notice it when it is already too late.</p>

                        <p>We could also reduce the repetition by moving the common part somewhere else and using it from there. But that doesn’t create the bond between the parts. In our minds they all belong to the same family, yet nowhere in the code does it say so. To the program, they are strangers to each other.</p>

                        <p>We can’t call strangers by a common name. Even a single task that applies to all of them has to be written separately for each one. And when a new member joins the family, we have to go back to every place that uses them and introduce the newcomer. So as the family grows, it isn’t the only thing growing, all the code that touches it grows too.</p>

                        <SubHeading>Writing the family bond into code</SubHeading>

                        <p>Inheritance carries this family bond from our minds into the code. We write what the family has in common into a single class, called the base class. The members of the family derive from it and have everything in common from the start. All that is left to write in a derived class is what makes it unique.</p>

                        <KeySentence>“I define what is common at the top, and everyone of that kind carries it.”</KeySentence>

                        <p>That place at the top is the base class. For a class to derive from it, being similar is not enough, it really has to be of that kind. So deriving doesn’t create a new kinship, it tells the program about one that already exists. Once the program knows this, we can call them all by a common name and write a task that uses what they share only once. And when a new member joins the family, that task accepts it without changing.</p>

                        <p>Still, the word inheritance can mislead us at one point. In real life, an inheritance is handed over once and that is the end of it. Here the bond never breaks, and a change we make at the top is reflected in every class below. Since there are no copies of the common part, there is nothing left to drift apart. But the same bond also carries a mistake made in the base class to the whole family.</p>

                        <p>Let’s see this in a family of vehicles. Every vehicle has a body and wheels, so we write them once at the top. The car, the truck and the fire truck get them ready-made and add only their own part. If we add a light at the top one day, all three of them have it.</p>

                        <VehicleScene locale={locale} />

                        <p>So how do we find what to write at the top? This is where Abstraction shows up again. When we peel away the differences between parts of the same kind, what remains is the essence that makes them all of that kind, and that essence is the base class. So finding the essence is the job of Abstraction, and tying the parts to it is the job of Inheritance.</p>

                        <SubHeading>Asking before deriving</SubHeading>

                        <p>Before we derive a class, we ask a single question. Is this a kind of that, or does it have that? A car is a vehicle, so it derives from the vehicle. An engine, on the other hand, is not a kind of car but a part of it. We don’t derive it, we keep it inside the car as a member.</p>

                        <SubHeading>Creating the bond</SubHeading>

                        <p>To derive a class in C++, we put a colon after the name of the new class and then write the name of the base class. If we want to derive the car from the vehicle, the first line of the class becomes <Code>class Car : public Vehicle</Code>. We can read this line as “a car is a vehicle”.</p>

                        <p>After this line, everything written in the vehicle is part of the car too, and we don’t write it again. Inside the car we add only what is unique to it. The word <Code>public</Code> in between keeps the vehicle’s public methods open to the outside in the car as well. If we leave it out, those methods are closed to the outside in the car.</p>

                        <p>But inheriting something doesn’t mean being able to reach it. The <Code>private</Code> members of the vehicle are inside the car too, yet the car’s own code can’t touch them directly. When we want derived classes to use a member as well, we make it <Code>protected</Code>. This is the word we said we’d come back to in the Encapsulation section. These members are open to the family and closed to the outside.</p>

                        <p>When we create a car, the constructor of its vehicle part runs first, and then the car’s own. In the scene too, the body came down first, and the part of its own landed on top of it.</p>

                        <SubHeading>Mistaking likeness for kinship</SubHeading>

                        <p>The most common mistake in Inheritance is using it only to avoid writing the same code again. Both a car and a house have a door, but that doesn’t make them family. If we derive one from the other just to share the code of the door, the program now takes the house for a vehicle too and accepts it wherever a vehicle is expected. When all they have in common is a part, we make that part a class of its own and put it as a member inside whatever needs it.</p>

                        <p>The second mistake is writing something into the base class that not everyone has. If we add the ladder the fire truck needs at the top, the car gets a ladder too. Everything we write at the top is a promise made on behalf of the whole family. If even one member can’t keep it, its place is not the top but the class that really has it.</p>

                        <p>The third is making the family deeper than it needs to be. As each class derives from yet another one, understanding the one at the bottom means reading every class above it. It also gets harder to see how far a small change at the very top reaches. So we keep the family as shallow as we can, and before adding a new layer we check whether we really need it.</p>

                        <SubHeading>The family of messages</SubHeading>

                        <p>Now let’s add two new features to our app. Users should be able to send photos and voice recordings too. First, our question. Is a photo message a message? Yes, and so is a voice message. Then we can derive all three from the same family.</p>

                        <p>So what do we write at the top? Let’s set aside the differences between the three and look at what remains. One is made of text, one of an image and one of sound. But whichever it is, every message is sent at some moment, and the other side has either seen it or not. These two pieces of information are what make a message a message, and all three share them, so we write them into the <Code>Message</Code> class.</p>

                        <p>The text, on the other hand, is not shared. Until now we only had one kind of message, so we kept it in <Code>Message</Code> as well. If we left it there, photos and voice messages would have an empty text and an edit method that is of no use. So we take it out of there.</p>

                        <CodeBlock code={family.base} />

                        <p>For its 15-minute rule, the text message needs to know when it was sent. Still, we didn’t open the <Code>sentAt</Code> field to the family, because then every new member could change the moment a message was sent. We wrote a <Code>protected</Code> method instead. The family can ask how old the message is, but can’t tamper with it.</p>

                        <p>Everything about the text now lives in a class of its own.</p>

                        <CodeBlock code={family.text} />

                        <p>The rules are the same, only their place has changed. The constructor no longer mentions <Code>sentAt</Code>, because <Code>Message</Code> takes care of that part in its own constructor.</p>

                        <p>A photo is made of colored dots placed side by side. We keep these dots in order, and the width tells how many of them fit in a row. Its rule is its own too. If the dots don’t fill the rows completely, there is no photo.</p>

                        <CodeBlock code={family.photo} />

                        <p>Sound is a wave. The microphone measures this wave thousands of times a second, and we keep the measurements in order. Since we know how many there are, we don’t need to store how many seconds the recording lasts.</p>

                        <CodeBlock code={family.voice} />

                        <p>Real apps compress photos and sound to save space, while here we keep them uncompressed.</p>

                        <p>All three classes hold completely different data and guard their own rules. There isn’t a single line in the photo or the voice message about when it was sent or whether it was seen, yet both of them know it.</p>

                        <CodeBlock code={family.use} />

                        <p>In the <Code>Chat</Code> class we make just one change. Since it sends text, it now uses <Code>TextMessage</Code> instead of <Code>Message</Code>. The latest version of the code is below.</p>

                        <Foldable label="Show the whole code">
                            <CodeBlock code={family.whole} />
                        </Foldable>

                        <p>With Inheritance we created the bond between the parts. We wrote what is common once at the top, and each derived class took it and added its own difference. Now the program knows they all belong to the same family, and we can call them by a common name.</p>

                        <p>But being from the same family doesn’t mean behaving the same way. Even if we ask all of them for the same thing, each should do it in its own way. When we want to show a message, text is written, a photo is drawn and a voice recording is played. If we ask what kind we are dealing with every time and act accordingly, the common name loses its meaning, and we have to go back to the same places for every new member of the family. So can we make the request once and leave how it is done to them? That is what <NextSection>Polymorphism</NextSection> is for. So let’s look at how the same request finds different answers.</p>

                        <Heading id="polymorphism">Polymorphism</Heading>

                        <p>We often expect the same task from the members of a family. Its name and its purpose are shared by all of them, but the way it is done changes with the kind. Each kind specializes the task in its own way. So what we have is not a set of unrelated tasks, but different ways of doing a single one.</p>

                        <p>The first way that comes to mind for putting this difference into code is to ask for the kind first. If it is this kind do it like this, if it is that kind do it like that. A question like this bothers no one while it sits in a single place. But as the program grows, the same question gets asked for other tasks too and scatters all over the code.</p>

                        <p>Then each kind’s own way of doing things piles up not in its own class, but in the places that use it. To understand how a single kind behaves, we have to visit all of them. And when we add a new kind, we have to find each one and write a new answer there. If we miss one, the program usually doesn’t warn us, and the new kind is ignored there or treated as if it were another one.</p>

                        <p>Yet the one who knows best how a task is done for its own kind is the object itself. Instead of leaving the task to it, we try to decide on its behalf.</p>

                        <SubHeading>Leaving the decision to the object</SubHeading>

                        <p>Polymorphism means that the object doing a task decides how it is done. Its name comes from the Greek words for “many” and “form”. The request is one, but each kind answers it in its own form.</p>

                        <KeySentence>“I say what I want, and it knows how to do it.”</KeySentence>

                        <p>For this, we first write the name of the task into the base class, so that we can ask everyone in the family for the same thing. Then each kind does that task in its own way, inside its own class. The code making the request doesn’t know which kind it is dealing with, and it doesn’t need to. The right way is chosen while the program runs, based on the real kind of the object.</p>

                        <p>This way, we no longer need to ask for the kind. Each kind’s own way of doing things returns to its own class from the places it was scattered across. And when a new kind joins the family, we don’t change the old code, we only write the new class. Even code that has never seen it before can work with it.</p>

                        <p>Here Polymorphism stands on the other principles. The common name that lets us make the same request to all of them comes from Inheritance. Separating the task we want from the way it is done is the idea of Abstraction. Polymorphism brings the two together and gives a single request many ways of being done.</p>

                        <SubHeading>Is it the same for every kind?</SubHeading>

                        <p>When we write a method into the base class, we ask ourselves a single question. Is this task done the same way in every kind? If the answer is yes, we write it as usual and leave it there. Turning on the light of a vehicle is the same in a car and in a truck, so there is nothing to specialize.</p>

                        <p>If some kinds may do the task differently, we put <Code>virtual</Code> in front of the method. This word tells the derived classes “do this in your own way if you like”. The horn is a good example. We write an ordinary horn sound at the top, and the car and the truck use it as it is. The fire truck writes the same method again in its own class and sounds a siren. This is called overriding.</p>

                        <p>At the end of the method we write again, we add <Code>override</Code>. It isn’t required, but it protects us from a silent mistake. If we misspell the name of the method, or if the one at the top isn’t <Code>virtual</Code>, we haven’t actually changed anything. When we write <Code>override</Code>, the compiler notices this and warns us.</p>

                        <SubHeading>Leaving the answer to the kinds</SubHeading>

                        <p>Sometimes we can’t find a common way to write at the top. The door of every car opens, but how it opens depends on the kind. The door of a sedan swings outward, the door of a sports car lifts up, and the door of a minibus slides to the side. We can’t say how the door of a car opens without knowing its kind. We don’t write the body of such a method, we put “<Code>= 0</Code>” at its end instead. It means “every car must be able to do this, but I don’t know how it will”.</p>

                        <DoorScene locale={locale} />

                        <p>A class with a method like this in it is called an abstract class. Since a part of it is missing, we can’t create an object from it alone. A derived class stays incomplete as well until it writes this method, so there is no way for us to forget it.</p>

                        <p>An abstract class is the clearest form in C++ of the interface idea we saw in the Abstraction section. At the top it only says what will be asked for, and how it is done stays entirely below.</p>

                        <SubHeading>The moment of the decision</SubHeading>

                        <p>When we write the code that opens the door, we usually can’t know which car will come along. That only becomes clear while the program runs, and <Code>virtual</Code> leaves the decision to exactly that moment. C++ then looks at the real kind of the object in front of it and opens the door accordingly. This is called a decision made at runtime.</p>

                        <p>Without <Code>virtual</Code> in front of the method, the decision is made much earlier, while the code is being compiled. This is called compile time. At that moment there is no object yet, and the compiler can only look at the kind written in the code. If it says “vehicle” there, the vehicle’s own method runs, even if what comes along is a minibus.</p>

                        <p>For this to work, we also need to reach the object in the right way. If we copy a minibus into a variable of the vehicle kind, C++ takes only the vehicle part, and everything unique to the minibus is left behind. So we don’t copy the object, we reach it through a reference (<Code>&amp;</Code>) or a pointer (<Code>*</Code>). Both show where the object is, so even if we only call it a “vehicle”, what we have in front of us is still a minibus.</p>

                        <SubHeading>Asking for the kind anyway</SubHeading>

                        <p>The most common mistake in Polymorphism is to keep asking for the kind even after setting it up. If we check whether we are dealing with a minibus before asking it to open its door, we have taken the decision away from the object again. And when a new kind is added, we have to go back to the same places. When we feel the need to ask such a question, the base class is usually missing a method. The solution is not to repeat the question, but to turn that task into a common request too.</p>

                        <p>The second mistake is changing the meaning of the request. Each kind can open its door in its own way, but in the end the door has to be open. If a class locks the door inside that same method, the compiler doesn’t object, but the code that trusts it is misled. What can be specialized is how the task is done, not what is done.</p>

                        <p>The third is setting this up when there is no one who would behave differently. If there is only one kind, or if all of them do the task the same way, <Code>virtual</Code> gains us nothing. It only sends the reader looking for other kinds that don’t exist. So until a second way of doing it really appears, a plain method is enough.</p>

                        <SubHeading>Messages that show themselves</SubHeading>

                        <p>Our app has three kinds of messages, but <Code>Chat</Code> can still only send text. Now we want to keep all of them in the same chat. Let’s first look at what the chat will ask of a message. The message should be able to get ready to be sent to the server, and to show itself on the screen. Every message must have both, but neither has a common way of being done. So we add them to the <Code>Message</Code> class without a body.</p>

                        <CodeBlock code={show.requests} />

                        <p>With this, <Code>Message</Code> became an abstract class. We could never send something that is only a “message” anyway, and now the code says so too. Next come the kinds’ own answers. For the text message, both are easy.</p>

                        <CodeBlock code={show.text} />

                        <p>To be sent, a photo lines up the colors of its dots one after another, and to be shown, it draws them row by row. In the terminal we use <Code>.</Code> for bright dots and <Code>#</Code> for dark ones.</p>

                        <CodeBlock code={show.photo} />

                        <p>The voice message lines up its measurements one after another too, and shows its length on the screen.</p>

                        <CodeBlock code={show.voice} />

                        <p>Now let’s go back to the <Code>Chat</Code> class. <Code>send</Code> no longer takes a text, but a pointer to any message.</p>

                        <CodeBlock code={show.outside} />

                        <p>When we call a method through a pointer, we write <Code>{"->"}</Code> instead of a dot. The list doesn’t hold the messages themselves either, it holds pointers to them.</p>

                        <CodeBlock code={show.inside} firstLine={show.insideLine} />

                        <p>There is no text, photo or voice anywhere in <Code>Chat</Code>. It only asks, and the messages know how it is done. Now let’s send all three and print the chat. We get the pointer to an object by putting <Code>&amp;</Code> in front of its name.</p>

                        <CodeBlock code={show.use} />

                        <p>This is how the chat looks on the screen.</p>

                        <CodeBlock code={show.output} language="text" />

                        <p>A single request, three different answers. If we want to add a location message to the app tomorrow, not a single line changes in the <Code>Chat</Code> class. We write the new class, answer two questions and send it.</p>

                        <p>The latest version of the code is below, if you’d like to add a message type of your own and try it.</p>

                        <Foldable label="Show the whole code">
                            <CodeBlock code={show.whole} />
                        </Foldable>

                        <Heading id="together">All four together</Heading>

                        <p>We looked at the four principles one by one, but in our app none of them worked alone. Encapsulation let each message protect its own rules. Abstraction put all the details of sending behind a single <Code>send</Code> request. Inheritance gathered what the messages have in common, and Polymorphism let each of them give its own answer to the same request. That we could add a location message without touching the <Code>Chat</Code> class is the result of all of them.</p>

                        <SubHeading>Keeping a change in its place</SubHeading>

                        <p>Software isn’t finished the day it is written. Its bugs get fixed, new features are added, some parts are rewritten from scratch. Code is maintainable when we can make these changes with the same ease every time. All four principles get us there the same way, by keeping the effect of a change in as small an area as possible. If the time limit for editing changes, we look at the <Code>TextMessage</Code> class, and if the encryption changes, we look at the <Code>Chat</Code> class. The rest of the code doesn’t even hear about it.</p>

                        <p>Modularity comes from here too. Parts that don’t know each other’s insides can be written and tested separately, and replaced with a new one when needed. It also makes it easier for everyone on a team to work on a different part at the same time.</p>

                        <SubHeading>Doing it on purpose</SubHeading>

                        <p>C++ gives us tools like <Code>class</Code>, <Code>private</Code> and <Code>virtual</Code>, but it doesn’t put them in the right place for us. A class with all its data out in the open compiles and runs too, and may cause no trouble in the early days. We pay for it when the project grows and we come back to that code months later. So we should see the principles not as decoration to add afterwards, but as part of the decisions we make while writing the code. For that, it is enough to ask ourselves a few questions about each class.</p>

                        <List items={[
                            "Who should be able to change this data?",
                            "What does the person using this really need to know?",
                            "Are these two things really of the same kind, or do they only look alike?",
                            "How many places will I have to touch when a new kind is added?",
                        ]} />

                        <p>Still, the goal isn’t to fit all four in everywhere. For a small program, a plain function is often the better choice. The principles don’t tell us what to write, they make us ask whether what we write will still be understandable and changeable tomorrow. And that is exactly the shared goal we named at the very beginning.</p>

                        <SubHeading>One last thing</SubHeading>

                        <p>In this post I tried both to understand and to explain the 4 principles of OOP, why they came about and how they complete each other. I hope you can apply these principles in your own projects too, and write code that is understandable, easy to change, and doesn’t get tangled as it grows. Thank you for reading this far.</p>
                    </>
                )}
            </PostBody>
        </PostPage>
    );
}

import { definePluginSettings } from "@api/Settings";
import definePlugin, { OptionType } from "@utils/types";

const settings = definePluginSettings({
    blacklist: {
        type: OptionType.STRING,
        description: "Comma separated words to filter (e.g. badword, otherword)",
        default: "",
        multiline: true
    }
});

function isBlacklisted(content: string): boolean {
    if (!content) return false;

    const words = settings.store.blacklist
        .split(",")
        .map(w => w.trim().toLowerCase())
        .filter(w => w.length > 0);

    if (words.length === 0) return false;

    return words.some(word => content.toLowerCase().includes(word));
}

function handleMessage(event: any) {
    if (event.type !== "MESSAGE_CREATE") return;
    if (!event.message?.content) return;

    if (isBlacklisted(event.message.content)) {
        event.type = "WORDFILTER_BLOCKED";
    }
}

function handleLoadedMessages(event: any) {
    if (event.type !== "LOAD_MESSAGES_SUCCESS") return;
    if (!event.messages?.length) return;

    event.messages = event.messages.filter(
        (msg: any) => !isBlacklisted(msg.content)
    );
}

export default definePlugin({
    name: "WordFilter",
    description: "Filters incoming messages containing blacklisted words",
    authors: [{ name: "Ellie", id: 403518060918472714n }],
    settings,

    start() {
        Vencord.Webpack.Common.FluxDispatcher.addInterceptor(handleMessage);
        Vencord.Webpack.Common.FluxDispatcher.addInterceptor(handleLoadedMessages);
    },

    stop() {
        const interceptors = Vencord.Webpack.Common.FluxDispatcher._interceptors;
        const idx = interceptors.indexOf(handleMessage);
        if (idx !== -1) interceptors.splice(idx, 1);

        const idx2 = interceptors.indexOf(handleLoadedMessages);
        if (idx2 !== -1) interceptors.splice(idx2, 1);
    }
});

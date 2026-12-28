import { TopicPage, topicMetadata } from "@/components/market/topic-page";
import { topicByPath } from "@/content/topics";

export const revalidate = 300;
const topic = topicByPath("/wohnwagen")!;
export const metadata = topicMetadata(topic);
export default function Page() { return <TopicPage topic={topic} />; }

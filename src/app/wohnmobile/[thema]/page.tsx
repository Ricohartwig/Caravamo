import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TopicPage, topicMetadata } from "@/components/market/topic-page";
import { topicByPath, TOPICS } from "@/content/topics";

export const revalidate = 300;
export const dynamicParams = false;
export const generateStaticParams = () => TOPICS.filter((t) => t.path.startsWith("/wohnmobile/")).map((t) => ({ thema: t.path.split("/")[2] }));

type Props = { params: Promise<{ thema: string }> };
const find = async (params: Props["params"]) => topicByPath(`/wohnmobile/${(await params).thema}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> { const t = await find(params); return t ? topicMetadata(t) : {}; }
export default async function Page({ params }: Props) { const t = await find(params); if (!t) notFound(); return <TopicPage topic={t} />; }

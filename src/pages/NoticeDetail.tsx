import { useParams } from "react-router-dom";

export default function NoticeDetail() {
  const { id } = useParams();
  return <h1 className="text-2xl font-bold">Notice {id}</h1>;
}
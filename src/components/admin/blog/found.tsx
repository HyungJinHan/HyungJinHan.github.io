import { createContext, useContext } from "react";
import { Marked } from "@/components/ui/marked";

/** 설정에서 찾는 말. 소문자. 찾지 않을 때는 비어 있다 */
export const FindWord = createContext("");

/** 이름과 설명에서 찾은 말에 색을 입힌다 */
export const Found = ({ children }: { children: string }) => <Marked text={children} words={useContext(FindWord)} />;

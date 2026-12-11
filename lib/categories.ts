import { fetchSite, type Category } from './site'
import { UUID } from './articles'

/** 이 사이트의 노출 카테고리에서 id로 찾는다. 다른 사이트 카테고리는 찾지 않는다. */
export async function findCategory(id: string): Promise<Category | null> {
  if (!UUID.test(id)) return null
  const site = await fetchSite()
  return site.categories.find((category) => category.id === id) ?? null
}

/** 글을 쓰고 목록으로 보는 유형 */
export const isPostable = (category: Category) => category.type === 'BOARD' || category.type === 'QNA'

const maxWords = [0, 0, 9, 14, 20, 27, 35, 52]
const structural =
  /\b(?:is|am|aren't|are|was|were|have|has|had|does|do|did|we|he|she|it|i|they|you|there|my|your|our|his|her|their|the|a|an|this|these|that|those|what|where|why|which|how|who|can|would|could|should|will|when|if|in|on|for|of|at|with|from|to|and|by|but|as|be)\b/i
const nonProse =
  /(@|https?:|www\.|[<>{}\[\]~#_=/\\]|(?:^|\s)[-+*]|\b(?:sign (?:up|in)|log (?:in|out)|read more|learn more|click here|all rights reserved|cookies?|terms of use|privacy policy|subscribe|skip to|enable javascript|share this|buy now|add to cart|enter your|forgot your|loading)\b)/i
export const idiom =
  /\b(?:[a-z]+(?:-[a-z]+){2,}|pay (?:what you (?:wish|want|can)|as you go)|under the weather|hit(?:s|ting)? the books|piece of cake|spill the beans|break a leg|by the book|out of the blue|on the same page|pulling my leg|kick(?:s|ed|ing)? the bucket|raining cats and dogs|the elephant in the room|money talks)\b/i
export const abbreviation = /\b(?:[A-Z]|Mr|Ms|Mrs|Dr|Prof|St|Jr|Sr|Inc|e\.g|i\.e)\.\s*$/

export function eligible(text, level) {
  if (level < 2 || text.length > 320 || !/^[A-Z][\s\S]+[.?!]$/.test(text)) return false
  if (nonProse.test(text) || idiom.test(text) || /[^\u0020-\u007e’“”–—]/.test(text)) return false
  if (/[.?!]\s+[A-Z]|[.?!]{2}/.test(text) || abbreviation.test(text)) return false
  const count = text.match(/[a-z]+(?:['’][a-z]+)?/gi)?.length ?? 0
  if (count < 3 || count > maxWords[level] || !structural.test(text)) return false
  if (
    level <= 3 &&
    /[;:“”"]|\b(?:although|unless|whenever|despite|while|whereas|whose|which|provided)\b/i.test(text)
  )
    return false
  if (level === 2 && /[,—]|\b(?:if|because|when|before|after|since|until|but|even|than)\b/i.test(text))
    return false
  return true
}

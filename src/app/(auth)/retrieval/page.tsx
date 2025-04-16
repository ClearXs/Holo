'use client';

import { useEffect, useState } from 'react';
import { Search, Sliders, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import useKnowledgeApi, { Knowledge, QueryResult } from '@/services/knowledge';
import { toast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import useVectorQueryStore, {
  DEFAULT_VECTOR_QUERY,
} from './vector-query-store';
import VectorQueryForm from './vector-query-form';

export default function KnowledgeSearch() {
  const knowledgeApi = useKnowledgeApi();

  const query = useVectorQueryStore((state) => state.vectorQuery);
  const setQuery = useVectorQueryStore((state) => state.setVectorQuery);

  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<QueryResult | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [knowledgeList, setKnowledgeList] = useState<Knowledge[]>([]);

  useEffect(() => {
    knowledgeApi.list().then((res) => {
      if (res.code === 200) {
        setKnowledgeList(res.data);
      } else {
        toast({
          title: 'Error loading knowledge bases',
          description: res.msg,
        });
      }
    });
  }, []);

  const resetSearch = () => {
    setQuery(DEFAULT_VECTOR_QUERY);
    setResults(null);
    setHasSearched(false);
  };

  const handleSearch = () => {
    if (!query.query_str.trim() || query.knowledge_ids.length === 0) return;

    setIsLoading(true);
    setResults(null);

    knowledgeApi
      .retrieval(query.knowledge_ids, {
        sub_ques_nums: query.sub_ques_nums,
        similarity_top_k: query.similarity_top_k,
        query_str: query.query_str,
        mode: query.mode,
        mmr_threshold: query.mmr_threshold,
        sparse_top_k: query.sparse_top_k,
        hybrid_top_k: query.hybrid_top_k,
      })
      .then((res) => {
        if (res.code === 200) {
          setResults(res.data);
          setHasSearched(true);
        } else {
          toast({
            variant: 'destructive',
            title: 'Failed Retrieval Knowledge',
            description: res.msg,
          });
        }
      })
      .finally(() => setIsLoading(false));
  };

  return (
    <div className='container mx-auto h-full flex flex-col'>
      {!hasSearched ? (
        // Initial centered search interface
        <div className='flex-1 flex flex-col items-center justify-center'>
          <div className='w-full max-w-2xl space-y-6'>
            <div className='text-center space-y-2 mb-8'>
              <h1 className='text-3xl font-bold tracking-tight'>
                Knowledge Base Search
              </h1>
              <p className='text-muted-foreground'>
                Search across multiple knowledge bases using semantic search
              </p>
            </div>

            <div className='flex gap-2'>
              <div className='flex-1'>
                <Input
                  placeholder='Enter your search query...'
                  value={query.query_str}
                  onChange={(e) =>
                    setQuery({ ...query, query_str: e.target.value })
                  }
                  onKeyDown={(e) => {
                    if (
                      e.key === 'Enter' &&
                      query.query_str.trim() &&
                      query.knowledge_ids.length > 0
                    ) {
                      handleSearch();
                    }
                  }}
                />
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant='outline' size='icon'>
                    <Sliders className='h-5 w-5' />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className='w-80' align='end'>
                  <ScrollArea className='-mx-1 p-4 faded-bottom scroll-smooth h-[20rem]'>
                    <VectorQueryForm knowledgeList={knowledgeList} />
                  </ScrollArea>
                </PopoverContent>
              </Popover>

              <Button
                onClick={handleSearch}
                disabled={
                  isLoading ||
                  !query.query_str.trim() ||
                  query.knowledge_ids.length === 0
                }
              >
                {isLoading ? (
                  <>
                    <span className='mr-2'>Searching</span>
                    <div className='h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent' />
                  </>
                ) : (
                  <>
                    <Search className='mr-2 h-4 w-4' />
                    Search
                  </>
                )}
              </Button>
            </div>

            {query.knowledge_ids.length === 0 && (
              <p className='text-sm text-amber-600 text-center'>
                Please select at least one knowledge base in settings
              </p>
            )}

            {query.knowledge_ids.length > 0 && (
              <div className='flex flex-wrap gap-2 justify-center'>
                <span className='text-sm text-muted-foreground'>Selected:</span>
                {query.knowledge_ids.map((kbId) => {
                  const kb = knowledgeList.find((k) => k.id === kbId);
                  return (
                    <Badge key={kbId} variant='secondary' className='text-xs'>
                      {kb?.name}
                    </Badge>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        // Search results view with search box at the top
        <div className='space-y-6'>
          <div className='sticky top-0 bg-background pt-2 pb-4 z-10'>
            <div className='flex gap-2 max-w-4xl mx-auto'>
              <div className='flex-1'>
                <Input
                  placeholder='Enter your search query...'
                  value={query.query_str}
                  onChange={(e) =>
                    setQuery({ ...query, query_str: e.target.value })
                  }
                  className='w-full'
                  onKeyDown={(e) => {
                    if (
                      (e.key === 'Enter' && !query.query_str.trim()) ||
                      query.knowledge_ids.length === 0
                    ) {
                      handleSearch();
                    }
                  }}
                />
              </div>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant='outline' size='icon'>
                    <Sliders className='h-4 w-4' />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className='w-80' align='end'>
                  <ScrollArea className='-mx-1 p-4 faded-bottom scroll-smooth h-[28rem]'>
                    <VectorQueryForm knowledgeList={knowledgeList} />
                  </ScrollArea>
                </PopoverContent>
              </Popover>

              <Button
                onClick={handleSearch}
                disabled={
                  isLoading ||
                  !query.query_str.trim() ||
                  query.knowledge_ids.length === 0
                }
              >
                {isLoading ? (
                  <>
                    <span className='mr-2'>Searching</span>
                    <div className='h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent' />
                  </>
                ) : (
                  <>
                    <Search className='mr-2 h-4 w-4' />
                    Search
                  </>
                )}
              </Button>

              {!isLoading && (
                <Button variant='ghost' size='icon' onClick={resetSearch}>
                  <X className='h-4 w-4' />
                </Button>
              )}
            </div>

            <div className='flex flex-wrap gap-2 mt-2 max-w-4xl mx-auto'>
              <span className='text-sm text-muted-foreground'>
                Searching in:
              </span>
              {query.knowledge_ids.map((kbId) => {
                const kb = knowledgeList.find((k) => k.id === kbId);
                return (
                  <Badge key={kbId} variant='secondary' className='text-xs'>
                    {kb?.name}
                  </Badge>
                );
              })}
            </div>
          </div>

          {isLoading && (
            <div className='max-w-4xl mx-auto'>
              <Card>
                <CardHeader>
                  <Skeleton className='h-8 w-3/4' />
                  <Skeleton className='h-4 w-1/2' />
                </CardHeader>
                <CardContent className='space-y-4'>
                  <Skeleton className='h-24 w-full' />
                  <div className='space-y-4'>
                    {Array(3)
                      .fill(null)
                      .map((_, i) => (
                        <div key={i} className='space-y-2'>
                          <Skeleton className='h-6 w-3/4' />
                          <Skeleton className='h-16 w-full' />
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {results && !isLoading && (
            <div className='max-w-4xl mx-auto'>
              <Card>
                <CardHeader>
                  <CardTitle className='text-xl'>Search Results</CardTitle>
                  <CardDescription>
                    Found {results.source_nodes.length} relevant results for
                    your query
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-6'>
                  <div className='p-4 bg-muted/50 rounded-lg'>
                    <p className='text-sm'>{results.response}</p>
                  </div>
                  <div className='grid grid-cols-1 md:grid-cols-1 gap-4'>
                    <h4>Source Nodes</h4>
                    {results.source_nodes.map((node) => (
                      <Card key={node.node.id_} className='overflow-hidden'>
                        <CardHeader className='p-4'>
                          <div className='flex justify-between items-start'>
                            <div>
                              <CardTitle className='text-sm'>
                                {node.node.text}
                              </CardTitle>
                              <CardDescription className='text-xs'>
                                {node.metadata?.source} •{' '}
                                {node.metadata?.last_updated}
                              </CardDescription>
                            </div>
                            <Badge variant='outline' className='bg-green-50'>
                              {node.score.toFixed(2)}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className='p-4 pt-0'>
                          <p className='text-sm line-clamp-3'>{node.content}</p>
                        </CardContent>
                        <CardFooter className='p-4 pt-0 flex flex-col items-start'>
                          <div className='flex flex-wrap gap-1 w-full'>
                            {node.metadata?.tags?.map((tag: string) => (
                              <Badge
                                key={tag}
                                variant='secondary'
                                className='text-xs'
                              >
                                {tag}
                              </Badge>
                            ))}
                          </div>
                          <div className='pt-2 text-xs text-muted-foreground'>
                            Author: {node.metadata?.author}
                          </div>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

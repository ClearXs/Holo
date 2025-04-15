'use client';

import { useState } from 'react';
import { Search, Sliders, FileText, X } from 'lucide-react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Define the types based on the provided data structure
interface VectorQuery {
  sub_ques_nums?: number;
  query_embedding?: number[];
  similarity_top_k?: number;
  doc_ids?: string[];
  node_ids?: string[];
  query_str: string;
  output_fields?: string[];
  embedding_field?: string;
  alpha?: number;
  filters?: Record<string, any>;
  mmr_threshold?: number;
  sparse_top_k?: number;
  hybrid_top_k?: number;
}

interface SourceNode {
  node_id: string;
  score: number;
  metadata: Record<string, any>;
  content?: string;
}

interface QueryResult {
  response: string;
  source_nodes: SourceNode[];
  metadata?: Record<string, any>;
}

// Mock data for knowledge bases
const knowledgeBases = [
  { id: 'kb1', name: 'Company Documentation' },
  { id: 'kb2', name: 'Product Manuals' },
  { id: 'kb3', name: 'Technical Specifications' },
  { id: 'kb4', name: 'Customer Support FAQs' },
  { id: 'kb5', name: 'Internal Policies' },
];

export default function KnowledgeSearch() {
  const [query, setQuery] = useState('');
  const [selectedKbs, setSelectedKbs] = useState<string[]>([]);
  const [subQuesNums, setSubQuesNums] = useState(3);
  const [similarityTopK, setSimilarityTopK] = useState(5);
  const [alpha, setAlpha] = useState(0.5);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<QueryResult | null>(null);
  const [expandedNodes, setExpandedNodes] = useState<string[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const toggleKnowledgeBase = (kbId: string) => {
    setSelectedKbs((prev) =>
      prev.includes(kbId) ? prev.filter((id) => id !== kbId) : [...prev, kbId]
    );
  };

  const toggleNodeExpansion = (nodeId: string) => {
    setExpandedNodes((prev) =>
      prev.includes(nodeId)
        ? prev.filter((id) => id !== nodeId)
        : [...prev, nodeId]
    );
  };

  const resetSearch = () => {
    setQuery('');
    setResults(null);
    setHasSearched(false);
  };

  const handleSearch = async () => {
    if (!query.trim() || selectedKbs.length === 0) return;

    setIsLoading(true);
    setResults(null);
    setHasSearched(true);

    try {
      // In a real application, this would be an API call
      // For demo purposes, we'll simulate a response after a delay
      const searchQuery: VectorQuery = {
        query_str: query,
        sub_ques_nums: subQuesNums,
        similarity_top_k: similarityTopK,
        alpha: alpha,
        doc_ids: selectedKbs,
      };

      console.log('Search query:', searchQuery);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Mock response
      const mockResult: QueryResult = {
        response: `Here's information related to your query about "${query}". I found several relevant documents in the selected knowledge bases.`,
        source_nodes: Array(similarityTopK)
          .fill(null)
          .map((_, i) => ({
            node_id: `node-${i + 1}`,
            score: Math.round((0.95 - i * 0.07) * 100) / 100,
            content: `This is a sample content snippet related to "${query}" from knowledge base ${
              selectedKbs[Math.floor(Math.random() * selectedKbs.length)]
            }. The content provides detailed information about the topic and related concepts.`,
            metadata: {
              title: `Document ${i + 1}: ${query
                .split(' ')
                .slice(0, 3)
                .join(' ')}...`,
              source:
                knowledgeBases[
                  Math.floor(Math.random() * knowledgeBases.length)
                ].name,
              last_updated: new Date(Date.now() - Math.random() * 10000000000)
                .toISOString()
                .split('T')[0],
              author: ['John Doe', 'Jane Smith', 'Alex Johnson'][
                Math.floor(Math.random() * 3)
              ],
              tags: ['documentation', 'reference', 'guide'].slice(
                0,
                Math.floor(Math.random() * 3) + 1
              ),
            },
          })),
      };

      setResults(mockResult);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='container mx-auto py-6 min-h-screen flex flex-col'>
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
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className='w-full text-lg h-12'
                  onKeyDown={(e) => {
                    if (
                      e.key === 'Enter' &&
                      query.trim() &&
                      selectedKbs.length > 0
                    ) {
                      handleSearch();
                    }
                  }}
                />
              </div>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant='outline' size='icon' className='h-12 w-12'>
                    <Sliders className='h-5 w-5' />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className='w-80' align='end'>
                  <div className='space-y-4'>
                    <div>
                      <h4 className='font-medium mb-2'>Knowledge Bases</h4>
                      <div className='grid grid-cols-1 gap-2'>
                        {knowledgeBases.map((kb) => (
                          <div
                            key={kb.id}
                            className='flex items-center space-x-2'
                          >
                            <Checkbox
                              id={`popup-${kb.id}`}
                              checked={selectedKbs.includes(kb.id)}
                              onCheckedChange={() => toggleKnowledgeBase(kb.id)}
                            />
                            <Label
                              htmlFor={`popup-${kb.id}`}
                              className='font-normal text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
                            >
                              {kb.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className='space-y-4'>
                      <h4 className='font-medium'>Search Parameters</h4>

                      <div className='space-y-2'>
                        <div className='flex items-center justify-between'>
                          <Label
                            htmlFor='popup-subQuesNums'
                            className='text-sm'
                          >
                            Sub-questions
                          </Label>
                          <span className='text-sm font-medium'>
                            {subQuesNums}
                          </span>
                        </div>
                        <Slider
                          id='popup-subQuesNums'
                          min={1}
                          max={5}
                          step={1}
                          value={[subQuesNums]}
                          onValueChange={(value) => setSubQuesNums(value[0])}
                        />
                      </div>

                      <div className='space-y-2'>
                        <div className='flex items-center justify-between'>
                          <Label
                            htmlFor='popup-similarityTopK'
                            className='text-sm'
                          >
                            Results count
                          </Label>
                          <span className='text-sm font-medium'>
                            {similarityTopK}
                          </span>
                        </div>
                        <Slider
                          id='popup-similarityTopK'
                          min={1}
                          max={10}
                          step={1}
                          value={[similarityTopK]}
                          onValueChange={(value) => setSimilarityTopK(value[0])}
                        />
                      </div>

                      <div className='space-y-2'>
                        <div className='flex items-center justify-between'>
                          <Label htmlFor='popup-alpha' className='text-sm'>
                            Hybrid search alpha
                          </Label>
                          <span className='text-sm font-medium'>
                            {alpha.toFixed(1)}
                          </span>
                        </div>
                        <Slider
                          id='popup-alpha'
                          min={0}
                          max={1}
                          step={0.1}
                          value={[alpha]}
                          onValueChange={(value) => setAlpha(value[0])}
                        />
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>

              <Button
                onClick={handleSearch}
                disabled={
                  isLoading || !query.trim() || selectedKbs.length === 0
                }
                className='h-12 px-6'
              >
                <Search className='mr-2 h-5 w-5' />
                Search
              </Button>
            </div>

            {selectedKbs.length === 0 && (
              <p className='text-sm text-amber-600 text-center'>
                Please select at least one knowledge base in settings
              </p>
            )}

            {selectedKbs.length > 0 && (
              <div className='flex flex-wrap gap-2 justify-center'>
                <span className='text-sm text-muted-foreground'>Selected:</span>
                {selectedKbs.map((kbId) => {
                  const kb = knowledgeBases.find((k) => k.id === kbId);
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
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className='w-full'
                  onKeyDown={(e) => {
                    if (
                      e.key === 'Enter' &&
                      query.trim() &&
                      selectedKbs.length > 0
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
                  <div className='space-y-4'>
                    <div>
                      <h4 className='font-medium mb-2'>Knowledge Bases</h4>
                      <div className='grid grid-cols-1 gap-2'>
                        {knowledgeBases.map((kb) => (
                          <div
                            key={kb.id}
                            className='flex items-center space-x-2'
                          >
                            <Checkbox
                              id={`popup-results-${kb.id}`}
                              checked={selectedKbs.includes(kb.id)}
                              onCheckedChange={() => toggleKnowledgeBase(kb.id)}
                            />
                            <Label
                              htmlFor={`popup-results-${kb.id}`}
                              className='font-normal text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
                            >
                              {kb.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className='space-y-4'>
                      <h4 className='font-medium'>Search Parameters</h4>

                      <div className='space-y-2'>
                        <div className='flex items-center justify-between'>
                          <Label
                            htmlFor='popup-results-subQuesNums'
                            className='text-sm'
                          >
                            Sub-questions
                          </Label>
                          <span className='text-sm font-medium'>
                            {subQuesNums}
                          </span>
                        </div>
                        <Slider
                          id='popup-results-subQuesNums'
                          min={1}
                          max={5}
                          step={1}
                          value={[subQuesNums]}
                          onValueChange={(value) => setSubQuesNums(value[0])}
                        />
                      </div>

                      <div className='space-y-2'>
                        <div className='flex items-center justify-between'>
                          <Label
                            htmlFor='popup-results-similarityTopK'
                            className='text-sm'
                          >
                            Results count
                          </Label>
                          <span className='text-sm font-medium'>
                            {similarityTopK}
                          </span>
                        </div>
                        <Slider
                          id='popup-results-similarityTopK'
                          min={1}
                          max={10}
                          step={1}
                          value={[similarityTopK]}
                          onValueChange={(value) => setSimilarityTopK(value[0])}
                        />
                      </div>

                      <div className='space-y-2'>
                        <div className='flex items-center justify-between'>
                          <Label
                            htmlFor='popup-results-alpha'
                            className='text-sm'
                          >
                            Hybrid search alpha
                          </Label>
                          <span className='text-sm font-medium'>
                            {alpha.toFixed(1)}
                          </span>
                        </div>
                        <Slider
                          id='popup-results-alpha'
                          min={0}
                          max={1}
                          step={0.1}
                          value={[alpha]}
                          onValueChange={(value) => setAlpha(value[0])}
                        />
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>

              <Button
                onClick={handleSearch}
                disabled={
                  isLoading || !query.trim() || selectedKbs.length === 0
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

              <Button variant='ghost' size='icon' onClick={resetSearch}>
                <X className='h-4 w-4' />
              </Button>
            </div>

            <div className='flex flex-wrap gap-2 mt-2 max-w-4xl mx-auto'>
              <span className='text-sm text-muted-foreground'>
                Searching in:
              </span>
              {selectedKbs.map((kbId) => {
                const kb = knowledgeBases.find((k) => k.id === kbId);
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

                  <Tabs defaultValue='list' className='w-full'>
                    <TabsList className='grid w-full max-w-md grid-cols-2'>
                      <TabsTrigger value='list'>List View</TabsTrigger>
                      <TabsTrigger value='cards'>Card View</TabsTrigger>
                    </TabsList>
                    <TabsContent value='list' className='mt-4'>
                      <div className='space-y-4'>
                        {results.source_nodes.map((node) => (
                          <Accordion
                            key={node.node_id}
                            type='single'
                            collapsible
                            className='border rounded-lg'
                            value={
                              expandedNodes.includes(node.node_id)
                                ? node.node_id
                                : ''
                            }
                          >
                            <AccordionItem
                              value={node.node_id}
                              className='border-none'
                            >
                              <div className='flex items-center justify-between px-4 py-2'>
                                <div className='flex items-center space-x-2'>
                                  <FileText className='h-4 w-4 text-muted-foreground' />
                                  <div>
                                    <p className='text-sm font-medium'>
                                      {node.metadata.title}
                                    </p>
                                    <p className='text-xs text-muted-foreground'>
                                      {node.metadata.source} •{' '}
                                      {node.metadata.last_updated}
                                    </p>
                                  </div>
                                </div>
                                <div className='flex items-center space-x-2'>
                                  <Badge
                                    variant='outline'
                                    className='bg-green-50'
                                  >
                                    {node.score.toFixed(2)}
                                  </Badge>
                                  <AccordionTrigger
                                    onClick={() =>
                                      toggleNodeExpansion(node.node_id)
                                    }
                                    className='h-8 w-8 p-0'
                                  />
                                </div>
                              </div>
                              <AccordionContent className='px-4 pb-3'>
                                <div className='space-y-2'>
                                  <p className='text-sm'>{node.content}</p>
                                  <div className='flex flex-wrap gap-1 pt-2'>
                                    {node.metadata.tags?.map((tag: string) => (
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
                                    Author: {node.metadata.author}
                                  </div>
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
                        ))}
                      </div>
                    </TabsContent>
                    <TabsContent value='cards' className='mt-4'>
                      <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                        {results.source_nodes.map((node) => (
                          <Card key={node.node_id} className='overflow-hidden'>
                            <CardHeader className='p-4'>
                              <div className='flex justify-between items-start'>
                                <div>
                                  <CardTitle className='text-sm'>
                                    {node.metadata.title}
                                  </CardTitle>
                                  <CardDescription className='text-xs'>
                                    {node.metadata.source} •{' '}
                                    {node.metadata.last_updated}
                                  </CardDescription>
                                </div>
                                <Badge
                                  variant='outline'
                                  className='bg-green-50'
                                >
                                  {node.score.toFixed(2)}
                                </Badge>
                              </div>
                            </CardHeader>
                            <CardContent className='p-4 pt-0'>
                              <p className='text-sm line-clamp-3'>
                                {node.content}
                              </p>
                            </CardContent>
                            <CardFooter className='p-4 pt-0 flex flex-col items-start'>
                              <div className='flex flex-wrap gap-1 w-full'>
                                {node.metadata.tags?.map((tag: string) => (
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
                                Author: {node.metadata.author}
                              </div>
                            </CardFooter>
                          </Card>
                        ))}
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

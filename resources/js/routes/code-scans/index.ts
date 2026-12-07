import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
    validateParameters,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\Projects\CodeScanController::index
 * @see app/Http/Controllers/Projects/CodeScanController.php:17
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/code-scans'
 */
export const index = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
});

index.definition = {
    methods: ['get', 'head'],
    url: '/{current_team?}/{project?}/code-scans',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Projects\CodeScanController::index
 * @see app/Http/Controllers/Projects/CodeScanController.php:17
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/code-scans'
 */
index.url = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args?.current_team === 'object' ? args.current_team.slug : args?.current_team) ?? '$currentTeam',
        project: (typeof args?.project === 'object' ? args.project.slug : args?.project) ?? '$currentTeam',
    };

    return (
        index.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\CodeScanController::index
 * @see app/Http/Controllers/Projects/CodeScanController.php:17
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/code-scans'
 */
index.get = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\CodeScanController::index
 * @see app/Http/Controllers/Projects/CodeScanController.php:17
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/code-scans'
 */
index.head = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Projects\CodeScanController::index
 * @see app/Http/Controllers/Projects/CodeScanController.php:17
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/code-scans'
 */
const indexForm = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Projects\CodeScanController::index
 * @see app/Http/Controllers/Projects/CodeScanController.php:17
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/code-scans'
 */
indexForm.get = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\CodeScanController::index
 * @see app/Http/Controllers/Projects/CodeScanController.php:17
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/code-scans'
 */
indexForm.head = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery),
        },
    }),
    method: 'get',
});

index.form = indexForm;
/**
 * @see \App\Http\Controllers\Projects\CodeScanController::show
 * @see app/Http/Controllers/Projects/CodeScanController.php:36
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/code-scans/{scan}'
 */
export const show = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              scan: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, scan: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/{current_team?}/{project?}/code-scans/{scan}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Projects\CodeScanController::show
 * @see app/Http/Controllers/Projects/CodeScanController.php:36
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/code-scans/{scan}'
 */
show.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              scan: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, scan: number | { id: number }],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            scan: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        scan: typeof args.scan === 'object' ? args.scan.id : args.scan,
    };

    return (
        show.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{scan}', parsedArgs.scan.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\CodeScanController::show
 * @see app/Http/Controllers/Projects/CodeScanController.php:36
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/code-scans/{scan}'
 */
show.get = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              scan: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, scan: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\CodeScanController::show
 * @see app/Http/Controllers/Projects/CodeScanController.php:36
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/code-scans/{scan}'
 */
show.head = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              scan: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, scan: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Projects\CodeScanController::show
 * @see app/Http/Controllers/Projects/CodeScanController.php:36
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/code-scans/{scan}'
 */
const showForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              scan: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, scan: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Projects\CodeScanController::show
 * @see app/Http/Controllers/Projects/CodeScanController.php:36
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/code-scans/{scan}'
 */
showForm.get = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              scan: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, scan: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\CodeScanController::show
 * @see app/Http/Controllers/Projects/CodeScanController.php:36
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/code-scans/{scan}'
 */
showForm.head = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              scan: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, scan: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery),
        },
    }),
    method: 'get',
});

show.form = showForm;
const codeScans = {
    index: Object.assign(index, index),
    show: Object.assign(show, show),
};

export default codeScans;

import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
    validateParameters,
} from './../../../../../wayfinder';
/**
 * @see \App\Http\Controllers\Projects\IssueController::index
 * @see app/Http/Controllers/Projects/IssueController.php:27
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues'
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
    url: '/{current_team?}/{project?}/issues',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Projects\IssueController::index
 * @see app/Http/Controllers/Projects/IssueController.php:27
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues'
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
 * @see \App\Http\Controllers\Projects\IssueController::index
 * @see app/Http/Controllers/Projects/IssueController.php:27
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues'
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
 * @see \App\Http\Controllers\Projects\IssueController::index
 * @see app/Http/Controllers/Projects/IssueController.php:27
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues'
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
 * @see \App\Http\Controllers\Projects\IssueController::index
 * @see app/Http/Controllers/Projects/IssueController.php:27
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues'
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
 * @see \App\Http\Controllers\Projects\IssueController::index
 * @see app/Http/Controllers/Projects/IssueController.php:27
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues'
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
 * @see \App\Http\Controllers\Projects\IssueController::index
 * @see app/Http/Controllers/Projects/IssueController.php:27
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues'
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
 * @see \App\Http\Controllers\Projects\IssueController::show
 * @see app/Http/Controllers/Projects/IssueController.php:43
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}'
 */
export const show = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/{current_team?}/{project?}/issues/{issue}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Projects\IssueController::show
 * @see app/Http/Controllers/Projects/IssueController.php:43
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}'
 */
show.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            issue: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        issue: typeof args.issue === 'object' ? args.issue.id : args.issue,
    };

    return (
        show.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{issue}', parsedArgs.issue.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\IssueController::show
 * @see app/Http/Controllers/Projects/IssueController.php:43
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}'
 */
show.get = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\IssueController::show
 * @see app/Http/Controllers/Projects/IssueController.php:43
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}'
 */
show.head = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Projects\IssueController::show
 * @see app/Http/Controllers/Projects/IssueController.php:43
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}'
 */
const showForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Projects\IssueController::show
 * @see app/Http/Controllers/Projects/IssueController.php:43
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}'
 */
showForm.get = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\IssueController::show
 * @see app/Http/Controllers/Projects/IssueController.php:43
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}'
 */
showForm.head = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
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
/**
 * @see \App\Http\Controllers\Projects\IssueController::update
 * @see app/Http/Controllers/Projects/IssueController.php:56
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}'
 */
export const update = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/{current_team?}/{project?}/issues/{issue}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\Projects\IssueController::update
 * @see app/Http/Controllers/Projects/IssueController.php:56
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}'
 */
update.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            issue: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        issue: typeof args.issue === 'object' ? args.issue.id : args.issue,
    };

    return (
        update.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{issue}', parsedArgs.issue.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\IssueController::update
 * @see app/Http/Controllers/Projects/IssueController.php:56
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}'
 */
update.patch = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\Projects\IssueController::update
 * @see app/Http/Controllers/Projects/IssueController.php:56
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}'
 */
const updateForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\IssueController::update
 * @see app/Http/Controllers/Projects/IssueController.php:56
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}'
 */
updateForm.patch = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery),
        },
    }),
    method: 'post',
});

update.form = updateForm;
/**
 * @see \App\Http\Controllers\Projects\IssueController::comment
 * @see app/Http/Controllers/Projects/IssueController.php:72
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}/comments'
 */
export const comment = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: comment.url(args, options),
    method: 'post',
});

comment.definition = {
    methods: ['post'],
    url: '/{current_team?}/{project?}/issues/{issue}/comments',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Projects\IssueController::comment
 * @see app/Http/Controllers/Projects/IssueController.php:72
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}/comments'
 */
comment.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            issue: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        issue: typeof args.issue === 'object' ? args.issue.id : args.issue,
    };

    return (
        comment.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{issue}', parsedArgs.issue.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\IssueController::comment
 * @see app/Http/Controllers/Projects/IssueController.php:72
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}/comments'
 */
comment.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: comment.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\IssueController::comment
 * @see app/Http/Controllers/Projects/IssueController.php:72
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}/comments'
 */
const commentForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: comment.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\IssueController::comment
 * @see app/Http/Controllers/Projects/IssueController.php:72
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/issues/{issue}/comments'
 */
commentForm.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              issue: number | { id: number };
          }
        | [current_team: string | { slug: string }, project: string | { slug: string }, issue: number | { id: number }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: comment.url(args, options),
    method: 'post',
});

comment.form = commentForm;
const IssueController = { index, show, update, comment };

export default IssueController;

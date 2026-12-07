import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
    validateParameters,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\Projects\RepositoryController::index
 * @see app/Http/Controllers/Projects/RepositoryController.php:39
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories'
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
    url: '/{current_team?}/{project?}/repositories',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::index
 * @see app/Http/Controllers/Projects/RepositoryController.php:39
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories'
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
 * @see \App\Http\Controllers\Projects\RepositoryController::index
 * @see app/Http/Controllers/Projects/RepositoryController.php:39
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories'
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
 * @see \App\Http\Controllers\Projects\RepositoryController::index
 * @see app/Http/Controllers/Projects/RepositoryController.php:39
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories'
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
 * @see \App\Http\Controllers\Projects\RepositoryController::index
 * @see app/Http/Controllers/Projects/RepositoryController.php:39
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories'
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
 * @see \App\Http\Controllers\Projects\RepositoryController::index
 * @see app/Http/Controllers/Projects/RepositoryController.php:39
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories'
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
 * @see \App\Http\Controllers\Projects\RepositoryController::index
 * @see app/Http/Controllers/Projects/RepositoryController.php:39
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories'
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
 * @see \App\Http\Controllers\Projects\RepositoryController::available
 * @see app/Http/Controllers/Projects/RepositoryController.php:77
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/available'
 */
export const available = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: available.url(args, options),
    method: 'get',
});

available.definition = {
    methods: ['get', 'head'],
    url: '/{current_team?}/{project?}/repositories/available',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::available
 * @see app/Http/Controllers/Projects/RepositoryController.php:77
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/available'
 */
available.url = (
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
        available.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::available
 * @see app/Http/Controllers/Projects/RepositoryController.php:77
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/available'
 */
available.get = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: available.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\RepositoryController::available
 * @see app/Http/Controllers/Projects/RepositoryController.php:77
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/available'
 */
available.head = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: available.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::available
 * @see app/Http/Controllers/Projects/RepositoryController.php:77
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/available'
 */
const availableForm = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: available.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::available
 * @see app/Http/Controllers/Projects/RepositoryController.php:77
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/available'
 */
availableForm.get = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: available.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\RepositoryController::available
 * @see app/Http/Controllers/Projects/RepositoryController.php:77
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/available'
 */
availableForm.head = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: available.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery),
        },
    }),
    method: 'get',
});

available.form = availableForm;
/**
 * @see \App\Http\Controllers\Projects\RepositoryController::store
 * @see app/Http/Controllers/Projects/RepositoryController.php:113
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories'
 */
export const store = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/{current_team?}/{project?}/repositories',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::store
 * @see app/Http/Controllers/Projects/RepositoryController.php:113
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories'
 */
store.url = (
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
        store.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::store
 * @see app/Http/Controllers/Projects/RepositoryController.php:113
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories'
 */
store.post = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::store
 * @see app/Http/Controllers/Projects/RepositoryController.php:113
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories'
 */
const storeForm = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::store
 * @see app/Http/Controllers/Projects/RepositoryController.php:113
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories'
 */
storeForm.post = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

store.form = storeForm;
/**
 * @see \App\Http\Controllers\Projects\RepositoryController::update
 * @see app/Http/Controllers/Projects/RepositoryController.php:162
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}'
 */
export const update = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/{current_team?}/{project?}/repositories/{repository}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::update
 * @see app/Http/Controllers/Projects/RepositoryController.php:162
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}'
 */
update.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            repository: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        repository: typeof args.repository === 'object' ? args.repository.id : args.repository,
    };

    return (
        update.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{repository}', parsedArgs.repository.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::update
 * @see app/Http/Controllers/Projects/RepositoryController.php:162
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}'
 */
update.patch = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::update
 * @see app/Http/Controllers/Projects/RepositoryController.php:162
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}'
 */
const updateForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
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
 * @see \App\Http\Controllers\Projects\RepositoryController::update
 * @see app/Http/Controllers/Projects/RepositoryController.php:162
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}'
 */
updateForm.patch = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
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
 * @see \App\Http\Controllers\Projects\RepositoryController::supplyChain
 * @see app/Http/Controllers/Projects/RepositoryController.php:174
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/supply-chain'
 */
export const supplyChain = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: supplyChain.url(args, options),
    method: 'post',
});

supplyChain.definition = {
    methods: ['post'],
    url: '/{current_team?}/{project?}/repositories/{repository}/supply-chain',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::supplyChain
 * @see app/Http/Controllers/Projects/RepositoryController.php:174
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/supply-chain'
 */
supplyChain.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            repository: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        repository: typeof args.repository === 'object' ? args.repository.id : args.repository,
    };

    return (
        supplyChain.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{repository}', parsedArgs.repository.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::supplyChain
 * @see app/Http/Controllers/Projects/RepositoryController.php:174
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/supply-chain'
 */
supplyChain.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: supplyChain.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::supplyChain
 * @see app/Http/Controllers/Projects/RepositoryController.php:174
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/supply-chain'
 */
const supplyChainForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: supplyChain.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::supplyChain
 * @see app/Http/Controllers/Projects/RepositoryController.php:174
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/supply-chain'
 */
supplyChainForm.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: supplyChain.url(args, options),
    method: 'post',
});

supplyChain.form = supplyChainForm;
/**
 * @see \App\Http\Controllers\Projects\RepositoryController::sbom
 * @see app/Http/Controllers/Projects/RepositoryController.php:389
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/sbom'
 */
export const sbom = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: sbom.url(args, options),
    method: 'get',
});

sbom.definition = {
    methods: ['get', 'head'],
    url: '/{current_team?}/{project?}/repositories/{repository}/sbom',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::sbom
 * @see app/Http/Controllers/Projects/RepositoryController.php:389
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/sbom'
 */
sbom.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            repository: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        repository: typeof args.repository === 'object' ? args.repository.id : args.repository,
    };

    return (
        sbom.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{repository}', parsedArgs.repository.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::sbom
 * @see app/Http/Controllers/Projects/RepositoryController.php:389
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/sbom'
 */
sbom.get = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: sbom.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\RepositoryController::sbom
 * @see app/Http/Controllers/Projects/RepositoryController.php:389
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/sbom'
 */
sbom.head = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: sbom.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::sbom
 * @see app/Http/Controllers/Projects/RepositoryController.php:389
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/sbom'
 */
const sbomForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: sbom.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::sbom
 * @see app/Http/Controllers/Projects/RepositoryController.php:389
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/sbom'
 */
sbomForm.get = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: sbom.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\RepositoryController::sbom
 * @see app/Http/Controllers/Projects/RepositoryController.php:389
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/sbom'
 */
sbomForm.head = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: sbom.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery),
        },
    }),
    method: 'get',
});

sbom.form = sbomForm;
/**
 * @see \App\Http\Controllers\Projects\RepositoryController::scan
 * @see app/Http/Controllers/Projects/RepositoryController.php:192
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/scan'
 */
export const scan = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: scan.url(args, options),
    method: 'post',
});

scan.definition = {
    methods: ['post'],
    url: '/{current_team?}/{project?}/repositories/{repository}/scan',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::scan
 * @see app/Http/Controllers/Projects/RepositoryController.php:192
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/scan'
 */
scan.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            repository: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        repository: typeof args.repository === 'object' ? args.repository.id : args.repository,
    };

    return (
        scan.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{repository}', parsedArgs.repository.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::scan
 * @see app/Http/Controllers/Projects/RepositoryController.php:192
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/scan'
 */
scan.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: scan.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::scan
 * @see app/Http/Controllers/Projects/RepositoryController.php:192
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/scan'
 */
const scanForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: scan.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::scan
 * @see app/Http/Controllers/Projects/RepositoryController.php:192
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/scan'
 */
scanForm.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: scan.url(args, options),
    method: 'post',
});

scan.form = scanForm;
/**
 * @see \App\Http\Controllers\Projects\RepositoryController::containerScan
 * @see app/Http/Controllers/Projects/RepositoryController.php:210
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/container-scan'
 */
export const containerScan = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: containerScan.url(args, options),
    method: 'post',
});

containerScan.definition = {
    methods: ['post'],
    url: '/{current_team?}/{project?}/repositories/{repository}/container-scan',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::containerScan
 * @see app/Http/Controllers/Projects/RepositoryController.php:210
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/container-scan'
 */
containerScan.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            repository: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        repository: typeof args.repository === 'object' ? args.repository.id : args.repository,
    };

    return (
        containerScan.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{repository}', parsedArgs.repository.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::containerScan
 * @see app/Http/Controllers/Projects/RepositoryController.php:210
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/container-scan'
 */
containerScan.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: containerScan.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::containerScan
 * @see app/Http/Controllers/Projects/RepositoryController.php:210
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/container-scan'
 */
const containerScanForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: containerScan.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::containerScan
 * @see app/Http/Controllers/Projects/RepositoryController.php:210
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/container-scan'
 */
containerScanForm.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: containerScan.url(args, options),
    method: 'post',
});

containerScan.form = containerScanForm;
/**
 * @see \App\Http\Controllers\Projects\RepositoryController::secretScan
 * @see app/Http/Controllers/Projects/RepositoryController.php:228
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/secret-scan'
 */
export const secretScan = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: secretScan.url(args, options),
    method: 'post',
});

secretScan.definition = {
    methods: ['post'],
    url: '/{current_team?}/{project?}/repositories/{repository}/secret-scan',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::secretScan
 * @see app/Http/Controllers/Projects/RepositoryController.php:228
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/secret-scan'
 */
secretScan.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            repository: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        repository: typeof args.repository === 'object' ? args.repository.id : args.repository,
    };

    return (
        secretScan.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{repository}', parsedArgs.repository.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::secretScan
 * @see app/Http/Controllers/Projects/RepositoryController.php:228
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/secret-scan'
 */
secretScan.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: secretScan.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::secretScan
 * @see app/Http/Controllers/Projects/RepositoryController.php:228
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/secret-scan'
 */
const secretScanForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: secretScan.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::secretScan
 * @see app/Http/Controllers/Projects/RepositoryController.php:228
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/secret-scan'
 */
secretScanForm.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: secretScan.url(args, options),
    method: 'post',
});

secretScan.form = secretScanForm;
/**
 * @see \App\Http\Controllers\Projects\RepositoryController::suggestPatch
 * @see app/Http/Controllers/Projects/RepositoryController.php:251
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/suggest-patch'
 */
export const suggestPatch = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: suggestPatch.url(args, options),
    method: 'post',
});

suggestPatch.definition = {
    methods: ['post'],
    url: '/{current_team?}/{project?}/repositories/{repository}/suggest-patch',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::suggestPatch
 * @see app/Http/Controllers/Projects/RepositoryController.php:251
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/suggest-patch'
 */
suggestPatch.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            repository: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        repository: typeof args.repository === 'object' ? args.repository.id : args.repository,
    };

    return (
        suggestPatch.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{repository}', parsedArgs.repository.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::suggestPatch
 * @see app/Http/Controllers/Projects/RepositoryController.php:251
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/suggest-patch'
 */
suggestPatch.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: suggestPatch.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::suggestPatch
 * @see app/Http/Controllers/Projects/RepositoryController.php:251
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/suggest-patch'
 */
const suggestPatchForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: suggestPatch.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::suggestPatch
 * @see app/Http/Controllers/Projects/RepositoryController.php:251
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/suggest-patch'
 */
suggestPatchForm.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: suggestPatch.url(args, options),
    method: 'post',
});

suggestPatch.form = suggestPatchForm;
/**
 * @see \App\Http\Controllers\Projects\RepositoryController::draftFix
 * @see app/Http/Controllers/Projects/RepositoryController.php:302
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/draft-fix'
 */
export const draftFix = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: draftFix.url(args, options),
    method: 'post',
});

draftFix.definition = {
    methods: ['post'],
    url: '/{current_team?}/{project?}/repositories/{repository}/draft-fix',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::draftFix
 * @see app/Http/Controllers/Projects/RepositoryController.php:302
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/draft-fix'
 */
draftFix.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            repository: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        repository: typeof args.repository === 'object' ? args.repository.id : args.repository,
    };

    return (
        draftFix.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{repository}', parsedArgs.repository.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::draftFix
 * @see app/Http/Controllers/Projects/RepositoryController.php:302
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/draft-fix'
 */
draftFix.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: draftFix.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::draftFix
 * @see app/Http/Controllers/Projects/RepositoryController.php:302
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/draft-fix'
 */
const draftFixForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: draftFix.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::draftFix
 * @see app/Http/Controllers/Projects/RepositoryController.php:302
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/draft-fix'
 */
draftFixForm.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: draftFix.url(args, options),
    method: 'post',
});

draftFix.form = draftFixForm;
/**
 * @see \App\Http\Controllers\Projects\RepositoryController::applyPatch
 * @see app/Http/Controllers/Projects/RepositoryController.php:338
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/apply-patch'
 */
export const applyPatch = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: applyPatch.url(args, options),
    method: 'post',
});

applyPatch.definition = {
    methods: ['post'],
    url: '/{current_team?}/{project?}/repositories/{repository}/apply-patch',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::applyPatch
 * @see app/Http/Controllers/Projects/RepositoryController.php:338
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/apply-patch'
 */
applyPatch.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            repository: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        repository: typeof args.repository === 'object' ? args.repository.id : args.repository,
    };

    return (
        applyPatch.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{repository}', parsedArgs.repository.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::applyPatch
 * @see app/Http/Controllers/Projects/RepositoryController.php:338
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/apply-patch'
 */
applyPatch.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: applyPatch.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::applyPatch
 * @see app/Http/Controllers/Projects/RepositoryController.php:338
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/apply-patch'
 */
const applyPatchForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: applyPatch.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::applyPatch
 * @see app/Http/Controllers/Projects/RepositoryController.php:338
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}/apply-patch'
 */
applyPatchForm.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: applyPatch.url(args, options),
    method: 'post',
});

applyPatch.form = applyPatchForm;
/**
 * @see \App\Http\Controllers\Projects\RepositoryController::destroy
 * @see app/Http/Controllers/Projects/RepositoryController.php:404
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}'
 */
export const destroy = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
});

destroy.definition = {
    methods: ['delete'],
    url: '/{current_team?}/{project?}/repositories/{repository}',
} satisfies RouteDefinition<['delete']>;

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::destroy
 * @see app/Http/Controllers/Projects/RepositoryController.php:404
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}'
 */
destroy.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            repository: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        repository: typeof args.repository === 'object' ? args.repository.id : args.repository,
    };

    return (
        destroy.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{repository}', parsedArgs.repository.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::destroy
 * @see app/Http/Controllers/Projects/RepositoryController.php:404
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}'
 */
destroy.delete = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::destroy
 * @see app/Http/Controllers/Projects/RepositoryController.php:404
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}'
 */
const destroyForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\RepositoryController::destroy
 * @see app/Http/Controllers/Projects/RepositoryController.php:404
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/repositories/{repository}'
 */
destroyForm.delete = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              repository: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              repository: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery),
        },
    }),
    method: 'post',
});

destroy.form = destroyForm;
const repositories = {
    index: Object.assign(index, index),
    available: Object.assign(available, available),
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    supplyChain: Object.assign(supplyChain, supplyChain),
    sbom: Object.assign(sbom, sbom),
    scan: Object.assign(scan, scan),
    containerScan: Object.assign(containerScan, containerScan),
    secretScan: Object.assign(secretScan, secretScan),
    suggestPatch: Object.assign(suggestPatch, suggestPatch),
    draftFix: Object.assign(draftFix, draftFix),
    applyPatch: Object.assign(applyPatch, applyPatch),
    destroy: Object.assign(destroy, destroy),
};

export default repositories;

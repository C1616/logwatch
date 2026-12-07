import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
    validateParameters,
} from './../../../../../wayfinder';
/**
 * @see \App\Http\Controllers\Projects\IntegrationController::index
 * @see app/Http/Controllers/Projects/IntegrationController.php:16
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations'
 */
const indexe8980dc68488511fffecc820e79c1a8f = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: indexe8980dc68488511fffecc820e79c1a8f.url(args, options),
    method: 'get',
});

indexe8980dc68488511fffecc820e79c1a8f.definition = {
    methods: ['get', 'head'],
    url: '/{current_team?}/{project?}/integrations',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::index
 * @see app/Http/Controllers/Projects/IntegrationController.php:16
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations'
 */
indexe8980dc68488511fffecc820e79c1a8f.url = (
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
        indexe8980dc68488511fffecc820e79c1a8f.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::index
 * @see app/Http/Controllers/Projects/IntegrationController.php:16
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations'
 */
indexe8980dc68488511fffecc820e79c1a8f.get = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: indexe8980dc68488511fffecc820e79c1a8f.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\IntegrationController::index
 * @see app/Http/Controllers/Projects/IntegrationController.php:16
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations'
 */
indexe8980dc68488511fffecc820e79c1a8f.head = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: indexe8980dc68488511fffecc820e79c1a8f.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::index
 * @see app/Http/Controllers/Projects/IntegrationController.php:16
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations'
 */
const indexe8980dc68488511fffecc820e79c1a8fForm = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: indexe8980dc68488511fffecc820e79c1a8f.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::index
 * @see app/Http/Controllers/Projects/IntegrationController.php:16
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations'
 */
indexe8980dc68488511fffecc820e79c1a8fForm.get = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: indexe8980dc68488511fffecc820e79c1a8f.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\IntegrationController::index
 * @see app/Http/Controllers/Projects/IntegrationController.php:16
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations'
 */
indexe8980dc68488511fffecc820e79c1a8fForm.head = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: indexe8980dc68488511fffecc820e79c1a8f.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery),
        },
    }),
    method: 'get',
});

indexe8980dc68488511fffecc820e79c1a8f.form = indexe8980dc68488511fffecc820e79c1a8fForm;
/**
 * @see \App\Http\Controllers\Projects\IntegrationController::index
 * @see app/Http/Controllers/Projects/IntegrationController.php:16
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/settings'
 */
const index97bb580a57079244b062a5cf8a0d1873 = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: index97bb580a57079244b062a5cf8a0d1873.url(args, options),
    method: 'get',
});

index97bb580a57079244b062a5cf8a0d1873.definition = {
    methods: ['get', 'head'],
    url: '/{current_team?}/{project?}/settings',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::index
 * @see app/Http/Controllers/Projects/IntegrationController.php:16
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/settings'
 */
index97bb580a57079244b062a5cf8a0d1873.url = (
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
        index97bb580a57079244b062a5cf8a0d1873.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::index
 * @see app/Http/Controllers/Projects/IntegrationController.php:16
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/settings'
 */
index97bb580a57079244b062a5cf8a0d1873.get = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: index97bb580a57079244b062a5cf8a0d1873.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\IntegrationController::index
 * @see app/Http/Controllers/Projects/IntegrationController.php:16
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/settings'
 */
index97bb580a57079244b062a5cf8a0d1873.head = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: index97bb580a57079244b062a5cf8a0d1873.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::index
 * @see app/Http/Controllers/Projects/IntegrationController.php:16
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/settings'
 */
const index97bb580a57079244b062a5cf8a0d1873Form = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index97bb580a57079244b062a5cf8a0d1873.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::index
 * @see app/Http/Controllers/Projects/IntegrationController.php:16
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/settings'
 */
index97bb580a57079244b062a5cf8a0d1873Form.get = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index97bb580a57079244b062a5cf8a0d1873.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\IntegrationController::index
 * @see app/Http/Controllers/Projects/IntegrationController.php:16
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/settings'
 */
index97bb580a57079244b062a5cf8a0d1873Form.head = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: index97bb580a57079244b062a5cf8a0d1873.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery),
        },
    }),
    method: 'get',
});

index97bb580a57079244b062a5cf8a0d1873.form = index97bb580a57079244b062a5cf8a0d1873Form;

export const index = {
    '/{current_team?}/{project?}/integrations': indexe8980dc68488511fffecc820e79c1a8f,
    '/{current_team?}/{project?}/settings': index97bb580a57079244b062a5cf8a0d1873,
};

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::store
 * @see app/Http/Controllers/Projects/IntegrationController.php:39
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations'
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
    url: '/{current_team?}/{project?}/integrations',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::store
 * @see app/Http/Controllers/Projects/IntegrationController.php:39
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations'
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
 * @see \App\Http\Controllers\Projects\IntegrationController::store
 * @see app/Http/Controllers/Projects/IntegrationController.php:39
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations'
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
 * @see \App\Http\Controllers\Projects\IntegrationController::store
 * @see app/Http/Controllers/Projects/IntegrationController.php:39
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations'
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
 * @see \App\Http\Controllers\Projects\IntegrationController::store
 * @see app/Http/Controllers/Projects/IntegrationController.php:39
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations'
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
 * @see \App\Http\Controllers\Projects\IntegrationController::update
 * @see app/Http/Controllers/Projects/IntegrationController.php:63
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations/{integration}'
 */
export const update = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              integration: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              integration: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

update.definition = {
    methods: ['patch'],
    url: '/{current_team?}/{project?}/integrations/{integration}',
} satisfies RouteDefinition<['patch']>;

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::update
 * @see app/Http/Controllers/Projects/IntegrationController.php:63
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations/{integration}'
 */
update.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              integration: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              integration: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            integration: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        integration: typeof args.integration === 'object' ? args.integration.id : args.integration,
    };

    return (
        update.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{integration}', parsedArgs.integration.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::update
 * @see app/Http/Controllers/Projects/IntegrationController.php:63
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations/{integration}'
 */
update.patch = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              integration: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              integration: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
});

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::update
 * @see app/Http/Controllers/Projects/IntegrationController.php:63
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations/{integration}'
 */
const updateForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              integration: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              integration: number | { id: number },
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
 * @see \App\Http\Controllers\Projects\IntegrationController::update
 * @see app/Http/Controllers/Projects/IntegrationController.php:63
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations/{integration}'
 */
updateForm.patch = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              integration: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              integration: number | { id: number },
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
 * @see \App\Http\Controllers\Projects\IntegrationController::destroy
 * @see app/Http/Controllers/Projects/IntegrationController.php:80
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations/{integration}'
 */
export const destroy = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              integration: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              integration: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
});

destroy.definition = {
    methods: ['delete'],
    url: '/{current_team?}/{project?}/integrations/{integration}',
} satisfies RouteDefinition<['delete']>;

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::destroy
 * @see app/Http/Controllers/Projects/IntegrationController.php:80
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations/{integration}'
 */
destroy.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              integration: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              integration: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            integration: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        integration: typeof args.integration === 'object' ? args.integration.id : args.integration,
    };

    return (
        destroy.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{integration}', parsedArgs.integration.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::destroy
 * @see app/Http/Controllers/Projects/IntegrationController.php:80
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations/{integration}'
 */
destroy.delete = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              integration: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              integration: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
});

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::destroy
 * @see app/Http/Controllers/Projects/IntegrationController.php:80
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations/{integration}'
 */
const destroyForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              integration: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              integration: number | { id: number },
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
 * @see \App\Http\Controllers\Projects\IntegrationController::destroy
 * @see app/Http/Controllers/Projects/IntegrationController.php:80
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations/{integration}'
 */
destroyForm.delete = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              integration: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              integration: number | { id: number },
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
/**
 * @see \App\Http\Controllers\Projects\IntegrationController::test
 * @see app/Http/Controllers/Projects/IntegrationController.php:87
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations/{integration}/test'
 */
export const test = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              integration: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              integration: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: test.url(args, options),
    method: 'post',
});

test.definition = {
    methods: ['post'],
    url: '/{current_team?}/{project?}/integrations/{integration}/test',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::test
 * @see app/Http/Controllers/Projects/IntegrationController.php:87
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations/{integration}/test'
 */
test.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              integration: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              integration: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            integration: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        integration: typeof args.integration === 'object' ? args.integration.id : args.integration,
    };

    return (
        test.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{integration}', parsedArgs.integration.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::test
 * @see app/Http/Controllers/Projects/IntegrationController.php:87
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations/{integration}/test'
 */
test.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              integration: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              integration: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: test.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::test
 * @see app/Http/Controllers/Projects/IntegrationController.php:87
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations/{integration}/test'
 */
const testForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              integration: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              integration: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: test.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\IntegrationController::test
 * @see app/Http/Controllers/Projects/IntegrationController.php:87
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/integrations/{integration}/test'
 */
testForm.post = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              integration: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              integration: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: test.url(args, options),
    method: 'post',
});

test.form = testForm;
const IntegrationController = { index, store, update, destroy, test };

export default IntegrationController;
